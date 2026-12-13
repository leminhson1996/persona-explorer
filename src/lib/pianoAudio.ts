// The piano's sound, synthesized with Web Audio (no samples to download), and the player
// that schedules a song's notes against the audio clock.
import type { TimedNote } from "./piano";

let ctx: AudioContext | null = null;
let bus: GainNode;
let master: GainNode;
let wave: PeriodicWave;
let volume = 0.8;

/** The shared audio graph, created on first use. Call from a click or key press so the browser lets it sound. */
function audio(): AudioContext {
  if (!ctx) {
    ctx = new AudioContext({ latencyHint: "interactive" });
    master = ctx.createGain();
    master.gain.value = volume;
    master.connect(ctx.destination);
    // A compressor keeps big chords from clipping.
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.ratio.value = 4;
    comp.attack.value = 0.004;
    comp.release.value = 0.2;
    comp.connect(master);
    bus = ctx.createGain();
    bus.connect(comp);

    // A little room: noise with an exponential tail as the impulse response.
    const seconds = 2.2;
    const impulse = ctx.createBuffer(2, Math.floor(ctx.sampleRate * seconds), ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * Math.exp((-5 * i) / data.length);
    }
    const room = ctx.createConvolver();
    room.buffer = impulse;
    const send = ctx.createGain();
    send.gain.value = 0.16;
    bus.connect(room);
    room.connect(send);
    send.connect(comp);

    // A string's overtones: each harmonic quieter than the one below it.
    const partials = 20;
    const real = new Float32Array(partials + 1);
    const imag = new Float32Array(partials + 1);
    for (let n = 1; n <= partials; n++) imag[n] = 1 / n ** 1.35;
    wave = ctx.createPeriodicWave(real, imag);
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

/** Wake the audio context inside a user gesture (Safari needs this before anything is scheduled later). */
export const unlockAudio = () => void audio();

export function setVolume(v: number) {
  volume = v;
  if (ctx) master.gain.setTargetAtTime(v, ctx.currentTime, 0.02);
}
export const getVolume = () => volume;

export interface Voice {
  /** Let go of the key: the damper falls and the note fades quickly. */
  release(at?: number): void;
  /** Silence it at once (pause, stop). */
  kill(): void;
}

/**
 * Strike one key. The tone is two slightly detuned strings through a low-pass filter that closes
 * as the note rings, so it starts bright and mellows; low notes ring long, high notes die fast.
 */
export function strike(midi: number, velocity: number, at?: number, releaseAt?: number): Voice {
  const ac = audio();
  const t = Math.max(at ?? 0, ac.currentTime);
  const f = 440 * 2 ** ((midi - 69) / 12);
  const tau = Math.min(3, Math.max(0.28, 2.6 * 2 ** (-(midi - 36) / 18)));
  const peak = (0.04 + 0.3 * velocity ** 1.5) * (1 - (midi - 60) / 140);

  const lp = ac.createBiquadFilter();
  lp.type = "lowpass";
  lp.Q.value = 0.6;
  lp.frequency.setValueAtTime(Math.min(18000, f * (2.5 + velocity * 10)), t);
  lp.frequency.setTargetAtTime(Math.min(18000, f * 1.8), t, 0.2 + tau * 0.3);

  const env = ac.createGain();
  env.gain.setValueAtTime(0, t);
  env.gain.linearRampToValueAtTime(peak, t + 0.005);
  env.gain.setTargetAtTime(0, t + 0.005, tau);

  const damper = ac.createGain();
  lp.connect(env);
  env.connect(damper);
  damper.connect(bus);

  const naturalEnd = t + tau * 7 + 0.5;
  const strings = [0, 3].map((cents, i) => {
    const o = ac.createOscillator();
    o.setPeriodicWave(wave);
    o.frequency.value = f;
    o.detune.value = cents;
    const g = ac.createGain();
    g.gain.value = i === 0 ? 0.65 : 0.35;
    o.connect(g);
    g.connect(lp);
    o.start(t);
    o.stop(naturalEnd);
    return o;
  });
  strings[0].onended = () => damper.disconnect();

  const stopAt = (when: number) => {
    for (const o of strings) {
      try {
        o.stop(when);
      } catch {
        /* already stopped */
      }
    }
  };
  let released = false;
  const voice: Voice = {
    release(when) {
      if (released) return;
      released = true;
      const r = Math.max(when ?? ac.currentTime, t + 0.03);
      if (r + 0.6 >= naturalEnd) return; // it will have faded on its own by then
      damper.gain.setTargetAtTime(0, r, 0.09);
      stopAt(r + 0.6);
    },
    kill() {
      released = true;
      const now = ac.currentTime;
      damper.gain.cancelScheduledValues(now);
      damper.gain.setTargetAtTime(0, now, 0.015);
      stopAt(now + 0.1);
    },
  };
  if (releaseAt !== undefined) voice.release(releaseAt);
  return voice;
}

export interface Player {
  play(from?: number): void;
  pause(): void;
  seek(seconds: number): void;
  /** Where the music is now, in seconds; follows the audio clock while playing. */
  position(): number;
  readonly playing: boolean;
}

/**
 * Plays a song's notes. Notes are handed to the audio clock a fraction of a second ahead,
 * so timing stays exact however busy the page is. `onEnd` fires when the piece has finished.
 */
export function createPlayer(notes: TimedNote[], duration: number, onEnd: () => void): Player {
  let playing = false;
  let offset = 0; // song time at which play() last started
  let t0 = 0; // audio-clock time of that moment
  let next = 0;
  let timer: ReturnType<typeof setInterval> | undefined;
  let sounding: { voice: Voice; end: number }[] = [];

  const position = () => (playing && ctx ? Math.min(duration, Math.max(0, ctx.currentTime - t0 + offset)) : offset);

  const halt = () => {
    clearInterval(timer);
    playing = false;
    sounding.forEach((s) => s.voice.kill());
    sounding = [];
  };

  const tick = () => {
    const ac = audio();
    const now = ac.currentTime;
    // A hidden tab's timers fire about once a second, so look further ahead there.
    const horizon = now + (document.hidden ? 2.5 : 0.35);
    while (next < notes.length && t0 + notes[next].start - offset < horizon) {
      const n = notes[next++];
      const at = t0 + n.start - offset;
      sounding.push({ voice: strike(n.midi, n.velocity, at, at + (n.end - n.start)), end: at + (n.end - n.start) });
    }
    sounding = sounding.filter((s) => s.end > now - 1);
    if (now - t0 + offset >= duration) {
      halt();
      offset = 0;
      onEnd();
    }
  };

  const player: Player = {
    get playing() {
      return playing;
    },
    position,
    play(from = offset) {
      halt();
      const ac = audio();
      offset = from >= duration - 0.05 ? 0 : from;
      t0 = ac.currentTime + 0.1;
      next = notes.findIndex((n) => n.start >= offset - 0.001);
      if (next === -1) next = notes.length;
      playing = true;
      tick();
      timer = setInterval(tick, 40);
    },
    pause() {
      const at = position();
      halt();
      offset = at;
    },
    seek(seconds) {
      const to = Math.min(duration, Math.max(0, seconds));
      if (playing) player.play(to);
      else offset = to;
    },
  };
  return player;
}
