// The keyboard's sounds, synthesized with Web Audio (no samples to download), and the player
// that schedules a song's notes against the audio clock.
import type { DrumId, InstrumentId, MelodicId, TimedNote } from "./piano";

let ctx: AudioContext | null = null;
let bus: GainNode;
let master: GainNode;
let noise: AudioBuffer;
let waves: Record<"organ" | "flute", PeriodicWave>;
let volume = 0.8;

/** The shared audio graph, created on first use. Call from a click or key press so the browser lets it sound. */
function audio(): AudioContext {
  if (!ctx) {
    ctx = new AudioContext({ latencyHint: "interactive" });
    master = ctx.createGain();
    master.gain.value = volume;
    master.connect(ctx.destination);
    // A compressor keeps big chords and a full ensemble from clipping.
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.ratio.value = 4;
    comp.attack.value = 0.004;
    comp.release.value = 0.2;
    comp.connect(master);
    bus = ctx.createGain();
    bus.connect(comp);

    // White noise: breath for the flute, the drum kit, and the room below.
    noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const white = noise.getChannelData(0);
    for (let i = 0; i < white.length; i++) white[i] = Math.random() * 2 - 1;

    // A little room: noise with an exponential tail as the impulse response. The tail grows darker
    // as it fades, the way a real room swallows the high frequencies first; that keeps it warm, not metallic.
    const impulse = ctx.createBuffer(2, Math.floor(ctx.sampleRate * 2.4), ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch);
      let smooth = 0;
      for (let i = 0; i < data.length; i++) {
        const x = i / data.length;
        const keep = 0.35 + 0.6 * x; // one-pole low-pass, closing over time
        smooth = smooth * keep + (Math.random() * 2 - 1) * (1 - keep);
        data[i] = smooth * Math.exp(-5.5 * x) * (1 + 2 * x);
      }
    }
    const room = ctx.createConvolver();
    room.buffer = impulse;
    const send = ctx.createGain();
    send.gain.value = 0.3;
    bus.connect(room);
    room.connect(send);
    send.connect(comp);

    const wave = (harmonics: number[]) => ctx!.createPeriodicWave(new Float32Array(harmonics.length + 1), new Float32Array([0, ...harmonics]));
    waves = {
      // Drawbars: 8', 4', 2⅔', 2', 1⅗'… pulled out by different amounts.
      organ: wave([1, 0.8, 0.55, 0.5, 0, 0.3, 0, 0.22]),
      // Nearly a pure tone.
      flute: wave([1, 0.32, 0.1, 0.04]),
    };
    warmPiano(ctx);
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
  /** Let go of the key: the note fades the way that instrument does. */
  release(at?: number): void;
  /** Silence it at once (pause, stop). */
  kill(): void;
}

// ---------- Building blocks ----------

type Source = AudioScheduledSourceNode;

interface Built {
  /** The last node of the instrument; its gain is the note's own envelope. */
  out: GainNode;
  sources: Source[];
  /** Seconds until the note has died away by itself. Leave out for instruments that sustain while the key is held. */
  ring?: number;
  /** How quickly it fades once the key is released (time constant, seconds). */
  release: number;
}

type Builder = (ac: AudioContext, midi: number, f: number, v: number, t: number) => Built;

const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));

function osc(ac: AudioContext, shape: OscillatorType | PeriodicWave, f: number, t: number, cents = 0): OscillatorNode {
  const o = ac.createOscillator();
  if (shape instanceof PeriodicWave) o.setPeriodicWave(shape);
  else o.type = shape;
  o.frequency.value = f;
  o.detune.value = cents;
  o.start(t);
  return o;
}

function gain(ac: AudioContext, value: number): GainNode {
  const g = ac.createGain();
  g.gain.value = value;
  return g;
}

function lowpass(ac: AudioContext, hz: number, q = 0.6): BiquadFilterNode {
  const lp = ac.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = Math.min(18000, hz);
  lp.Q.value = q;
  return lp;
}

function filtered(ac: AudioContext, type: BiquadFilterType, hz: number, q = 0.7): BiquadFilterNode {
  const f = ac.createBiquadFilter();
  f.type = type;
  f.frequency.value = hz;
  f.Q.value = q;
  return f;
}

function noiseSource(ac: AudioContext, t: number): AudioBufferSourceNode {
  const n = ac.createBufferSource();
  n.buffer = noise;
  n.loop = true;
  n.start(t, Math.random() * 1.5);
  return n;
}

/** A struck or plucked envelope: up in a few milliseconds, then dying away. */
function struck(g: GainNode, t: number, peak: number, tau: number, attack = 0.004) {
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(peak, t + attack);
  g.gain.setTargetAtTime(0, t + attack, tau);
}

/** A blown or bowed envelope: rises, then holds for as long as the key is down. */
function held(g: GainNode, t: number, peak: number, attack: number) {
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(peak, t + attack);
}

/** Vibrato that comes in after a moment, as a player's does. Returns the LFO (a source that must be stopped). */
function vibrato(ac: AudioContext, t: number, targets: OscillatorNode[], rate: number, cents: number, delay: number): OscillatorNode {
  const lfo = osc(ac, "sine", rate, t);
  const depth = gain(ac, 0);
  depth.gain.setValueAtTime(0, t + delay);
  depth.gain.linearRampToValueAtTime(cents, t + delay + 0.3);
  lfo.connect(depth);
  targets.forEach((o) => depth.connect(o.detune));
  return lfo;
}

// ---------- Plucked strings (Karplus–Strong) ----------

const plucks = new Map<string, { buffer: AudioBuffer; rate: number }>();

/**
 * A plucked string, rendered once per note and cached: a burst of noise circulating in a delay line
 * one period long, losing a little brightness on every pass. `blend` 0.5 damps fastest (nylon);
 * lower keeps the shimmer of a steel string.
 */
function pluck(ac: AudioContext, kind: string, midi: number, f: number, o: { blend: number; decay: number; soft: number; seconds: number }) {
  const key = `${kind}:${midi}`;
  let hit = plucks.get(key);
  if (!hit) {
    const sr = ac.sampleRate;
    const period = Math.max(2, Math.round(sr / f - o.blend));
    const data = new Float32Array(Math.floor(sr * o.seconds));
    // The pluck itself: noise, smoothed a little for a softer fingertip.
    let prev = 0;
    for (let i = 0; i < period; i++) {
      prev = prev * o.soft + (Math.random() * 2 - 1) * (1 - o.soft);
      data[i] = prev;
    }
    let peak = 0;
    for (let i = period + 1; i < data.length; i++) {
      data[i] = o.decay * ((1 - o.blend) * data[i - period] + o.blend * data[i - period - 1]);
    }
    for (let i = 0; i < data.length; i++) peak = Math.max(peak, Math.abs(data[i]));
    const fade = Math.floor(data.length * 0.1);
    for (let i = 0; i < data.length; i++) data[i] = (data[i] / (peak || 1)) * Math.min(1, (data.length - i) / fade);
    const buffer = ac.createBuffer(1, data.length, sr);
    buffer.copyToChannel(data, 0);
    // The loop's true period is `period + blend` samples; the playback rate puts it exactly in tune.
    hit = { buffer, rate: (f * (period + o.blend)) / sr };
    plucks.set(key, hit);
  }
  return hit;
}

const plucked = (kind: string, o: { blend: number; decay: number; soft: number; seconds: number; level: number; release: number }): Builder =>
  (ac, midi, f, v, t) => {
    const { buffer, rate } = pluck(ac, kind, midi, f, o);
    const src = ac.createBufferSource();
    src.buffer = buffer;
    src.playbackRate.value = rate;
    const lp = lowpass(ac, 1400 + v * 9000);
    const out = gain(ac, o.level * (0.25 + 0.75 * v));
    src.connect(lp);
    lp.connect(out);
    src.start(t);
    return { out, sources: [src], ring: buffer.duration / rate, release: o.release };
  };

// ---------- The piano's strings ----------

const pianoNotes = new Map<number, AudioBuffer>();

/**
 * One piano note, built partial by partial the way a string actually behaves, rendered once and cached:
 * - stiff strings: overtones sit a little sharp of the harmonic series, more so the higher they go;
 * - every overtone fades at its own rate, the high ones first, so the note mellows as it rings;
 * - each note is several strings a hair out of tune: a loud part that dies quickly and a quieter
 *   aftersound that lingers and slowly beats against it;
 * - register: bass notes carry dozens of overtones under a gentle roll-off and ring for seconds (warm);
 *   treble notes have only a few, kept bright, and are gone quickly (crisp);
 * - the felt hammer: a soft thud of noise at the very start, and an onset that is slower in the bass.
 */
function renderPiano(ac: AudioContext, midi: number): AudioBuffer {
  const sr = ac.sampleRate;
  const f = 440 * 2 ** ((midi - 69) / 12);
  const register = clamp((midi - 36) / 60, 0, 1); // 0 at C2 … 1 at C7
  const tau1 = 4.5 * 2 ** (-(midi - 36) / 19);
  const seconds = clamp(tau1 * 4.5, 1.5, 7);
  const data = new Float32Array(Math.floor(sr * seconds));
  const stiffness = 1e-4 + 7e-5 * 2 ** ((midi - 48) / 9);
  const knee = 1700 + 5800 * register ** 1.4; // above this the overtones thin out
  const top = Math.min(sr * 0.45, 16000);

  for (let n = 1; n <= 40; n++) {
    const fn = f * n * Math.sqrt(1 + stiffness * n * n);
    if (fn > top) break;
    // The hammer strikes about an eighth of the way along the string, which weakens every 8th overtone.
    const level = (1 / n) * (0.25 + 0.75 * Math.abs(Math.sin((n * Math.PI) / 8.3))) / (1 + (fn / knee) ** 2);
    const tauN = Math.max(0.05, tau1 * n ** -0.75);
    const parts = [
      { amp: level, tau: tauN * 0.4, cents: 0 },
      { amp: level * 0.3, tau: tauN * 1.5, cents: 0.6 + Math.random() * 0.8 },
    ];
    for (const part of parts) {
      const w = (2 * Math.PI * fn * 2 ** (part.cents / 1200)) / sr;
      const r = Math.exp(-1 / (part.tau * sr));
      const c = r * Math.cos(w);
      const s = r * Math.sin(w);
      const phase = Math.random() * 2 * Math.PI;
      let re = part.amp * Math.cos(phase);
      let im = part.amp * Math.sin(phase);
      const until = Math.min(data.length, Math.floor(part.tau * 8 * sr));
      // A decaying sinusoid as a rotating, shrinking vector: four multiplications a sample.
      for (let i = 0; i < until; i++) {
        data[i] += im;
        const x = re * c - im * s;
        im = re * s + im * c;
        re = x;
      }
    }
  }

  let peak = 0;
  for (let i = 0; i < data.length; i++) peak = Math.max(peak, Math.abs(data[i]));
  const rise = Math.floor(sr * (0.004 - 0.003 * register));
  const fade = Math.floor(data.length * 0.15);
  const thud = Math.floor(sr * 0.05);
  const keep = 0.9 - 0.25 * register; // the thud is duller in the bass
  let felt = 0;
  for (let i = 0; i < data.length; i++) {
    let x = data[i] / (peak || 1);
    if (i < rise) x *= 0.5 - 0.5 * Math.cos((Math.PI * i) / rise);
    if (i < thud) {
      felt = felt * keep + (Math.random() * 2 - 1) * (1 - keep);
      x += felt * 0.5 * Math.exp(-i / (sr * 0.01));
    }
    data[i] = x * Math.min(1, (data.length - i) / fade);
  }
  const buffer = ac.createBuffer(1, data.length, sr);
  buffer.copyToChannel(data, 0);
  return buffer;
}

function pianoNote(ac: AudioContext, midi: number): AudioBuffer {
  let b = pianoNotes.get(midi);
  if (!b) pianoNotes.set(midi, (b = renderPiano(ac, midi)));
  return b;
}

/** Render the keyboard's notes in the background, from the middle outward, so no key has to wait for its first press. */
function warmPiano(ac: AudioContext) {
  const order = Array.from({ length: 61 }, (_, i) => 66 + (i % 2 ? (i + 1) / 2 : -i / 2));
  const step = () => {
    const midi = order.shift();
    if (midi === undefined) return;
    pianoNote(ac, midi);
    setTimeout(step, 12);
  };
  setTimeout(step, 200);
}

// ---------- The instruments ----------

const BUILD: Record<MelodicId, Builder> = {
  // The rendered string (see renderPiano), struck harder or softer: a soft touch is also a darker one.
  piano(ac, midi, f, v, t) {
    const src = ac.createBufferSource();
    src.buffer = pianoNote(ac, midi);
    const lp = lowpass(ac, 500 + f * 1.5 + v * v * 15000, 0.5);
    const out = gain(ac, 0.05 + 0.42 * v ** 1.5);
    src.connect(lp);
    lp.connect(out);
    src.start(t);
    // Dampers are heavier in the bass, and the top octave-and-a-half has none at all: it just rings.
    return { out, sources: [src], ring: src.buffer.duration, release: midi > 88 ? 0.7 : midi < 48 ? 0.14 : 0.08 };
  },

  // FM: a sine whose pitch is wobbled by another sine, hard at the strike and settling to a bell-like hum.
  epiano(ac, midi, f, v, t) {
    const tau = clamp(1.8 * 2 ** (-(midi - 48) / 24), 0.5, 2.2);
    const carrier = osc(ac, "sine", f, t);
    const mod = osc(ac, "sine", f, t);
    const index = gain(ac, 0);
    index.gain.setValueAtTime(f * (0.5 + 2.2 * v), t);
    index.gain.setTargetAtTime(f * 0.12, t, 0.22);
    mod.connect(index);
    index.connect(carrier.frequency);
    const tine = osc(ac, "sine", f * 7, t);
    const tineGain = gain(ac, 0);
    struck(tineGain, t, 0.12 * v, 0.07, 0.002);
    const out = gain(ac, 0);
    struck(out, t, 0.08 + 0.2 * v, tau);
    carrier.connect(out);
    tine.connect(tineGain);
    tineGain.connect(out);
    return { out, sources: [carrier, mod, tine], ring: tau * 6, release: 0.12 };
  },

  // Drawbars plus a sub octave, with the slow wobble of a rotating speaker. Holds until the key comes up.
  organ(ac, _midi, f, v, t) {
    const main = osc(ac, waves.organ, f, t);
    const sub = osc(ac, "sine", f / 2, t);
    const subGain = gain(ac, 0.4);
    const out = gain(ac, 0);
    held(out, t, 0.1 + 0.05 * v, 0.008);
    main.connect(out);
    sub.connect(subGain);
    subGain.connect(out);
    return { out, sources: [main, sub, vibrato(ac, t, [main, sub], 6.3, 5, 0)], release: 0.04 };
  },

  // A section of bowed strings: three sawtooths a few cents apart, softened, swelling in.
  strings(ac, _midi, f, v, t) {
    const lp = lowpass(ac, Math.min(6500, f * 3 + 900), 0.5);
    const out = gain(ac, 0);
    held(out, t, 0.05 + 0.07 * v, 0.07 + (1 - v) * 0.1);
    lp.connect(out);
    const saws = [-9, 0, 8].map((cents) => {
      const o = osc(ac, "sawtooth", f, t, cents);
      o.connect(lp);
      return o;
    });
    return { out, sources: [...saws, vibrato(ac, t, saws, 5.6, 6, 0.2)], release: 0.22 };
  },

  // An almost pure tone with a thread of breath in it.
  flute(ac, _midi, f, v, t) {
    const tone = osc(ac, waves.flute, f, t);
    const breath = noiseSource(ac, t);
    const band = filtered(ac, "bandpass", f * 2, 1.2);
    const air = gain(ac, 0);
    // A puff at the start of the note, then just a trace.
    air.gain.setValueAtTime(0.5, t);
    air.gain.setTargetAtTime(0.12, t, 0.06);
    const out = gain(ac, 0);
    held(out, t, 0.1 + 0.14 * v, 0.045);
    tone.connect(out);
    breath.connect(band);
    band.connect(air);
    air.connect(out);
    return { out, sources: [tone, breath, vibrato(ac, t, [tone], 5, 7, 0.25)], release: 0.07 };
  },

  // Sawtooths through a filter that opens with the breath: the "blat" at the front of a brass note.
  brass(ac, _midi, f, v, t) {
    const lp = lowpass(ac, f * 1.2, 1.4);
    lp.frequency.setValueAtTime(Math.min(18000, f * 1.2), t);
    lp.frequency.linearRampToValueAtTime(Math.min(18000, f * (3 + 3.5 * v)), t + 0.06);
    lp.frequency.setTargetAtTime(Math.min(18000, f * (2 + 2 * v)), t + 0.06, 0.2);
    const out = gain(ac, 0);
    held(out, t, 0.06 + 0.08 * v, 0.035);
    lp.connect(out);
    const saws = [-4, 4].map((cents) => {
      const o = osc(ac, "sawtooth", f, t, cents);
      o.connect(lp);
      return o;
    });
    return { out, sources: [...saws, vibrato(ac, t, saws, 5.2, 4, 0.35)], release: 0.07 };
  },

  guitar: plucked("guitar", { blend: 0.5, decay: 0.997, soft: 0.55, seconds: 2.6, level: 0.5, release: 0.12 }),
  // Đàn tranh: steel strings, brighter and longer-ringing.
  zither: plucked("zither", { blend: 0.28, decay: 0.9985, soft: 0.1, seconds: 3.2, level: 0.42, release: 0.3 }),

  // A plucked bass: a sine for weight, a filtered sawtooth for the finger.
  bass(ac, _midi, f, v, t) {
    const lp = lowpass(ac, f * 6, 2);
    lp.frequency.setValueAtTime(Math.min(18000, f * (3 + 5 * v)), t);
    lp.frequency.setTargetAtTime(f * 1.8, t, 0.12);
    const saw = osc(ac, "sawtooth", f, t);
    const sine = osc(ac, "sine", f, t);
    const sineGain = gain(ac, 0.9);
    const sawGain = gain(ac, 0.5);
    const out = gain(ac, 0);
    const peak = 0.16 + 0.2 * v;
    out.gain.setValueAtTime(0, t);
    out.gain.linearRampToValueAtTime(peak, t + 0.005);
    out.gain.setTargetAtTime(peak * 0.55, t + 0.005, 0.25);
    saw.connect(sawGain);
    sawGain.connect(lp);
    lp.connect(out);
    sine.connect(sineGain);
    sineGain.connect(out);
    return { out, sources: [saw, sine], release: 0.06 };
  },

  // Metal tines: a pure tone with a glint above it that fades first. Rings on after the key is up.
  musicbox(ac, midi, f, v, t) {
    const tau = clamp(1.3 * 2 ** (-(midi - 60) / 24), 0.4, 1.8);
    const out = gain(ac, 0);
    struck(out, t, 0.08 + 0.2 * v, tau, 0.002);
    const sources = [[1, 0.8, 1], [3, 0.2, 0.35], [5.4, 0.08, 0.12]].map(([ratio, level, life]) => {
      const o = osc(ac, "sine", f * ratio, t);
      const g = gain(ac, level);
      g.gain.setValueAtTime(level, t);
      if (life < 1) g.gain.setTargetAtTime(0, t, tau * life);
      o.connect(g);
      g.connect(out);
      return o;
    });
    return { out, sources, ring: tau * 6.5, release: 0.5 };
  },

  // A wooden bar: the tone, plus the knock of the mallet two octaves up that is gone at once.
  marimba(ac, midi, f, v, t) {
    const tau = clamp(0.5 * 2 ** (-(midi - 48) / 30), 0.14, 0.6);
    const out = gain(ac, 0);
    struck(out, t, 0.12 + 0.26 * v, tau, 0.002);
    const tone = osc(ac, "sine", f, t);
    const knock = osc(ac, "sine", f * 4, t);
    const knockGain = gain(ac, 0);
    struck(knockGain, t, 0.35, 0.03, 0.001);
    tone.connect(out);
    knock.connect(knockGain);
    knockGain.connect(out);
    return { out, sources: [tone, knock], ring: tau * 7, release: 0.15 };
  },
};

/**
 * Sound one note on an instrument. Held instruments (organ, strings, flute, brass, bass) sound until
 * released; struck ones die away by themselves. `releaseAt` schedules the release up front, for playback.
 */
export function strike(instrument: InstrumentId, midi: number, velocity: number, at?: number, releaseAt?: number): Voice {
  const ac = audio();
  const t = Math.max(at ?? 0, ac.currentTime);
  const build = BUILD[instrument === "drums" ? "piano" : instrument];
  const { out, sources, ring, release } = build(ac, midi, 440 * 2 ** ((midi - 69) / 12), velocity, t);

  const damper = ac.createGain();
  out.connect(damper);
  // Low notes sit a little to the left and high notes to the right, as they do at the keyboard.
  const pan = ac.createStereoPanner();
  pan.pan.value = clamp((midi - 66) / 70, -0.45, 0.45);
  damper.connect(pan);
  pan.connect(bus);
  const naturalEnd = ring === undefined ? Infinity : t + ring;
  const stopAt = (when: number) => {
    for (const s of sources) {
      try {
        s.stop(when);
      } catch {
        /* already stopped */
      }
    }
  };
  if (ring !== undefined) stopAt(naturalEnd);
  sources[0].onended = () => pan.disconnect();

  let released = false;
  const voice: Voice = {
    release(when) {
      if (released) return;
      released = true;
      const r = Math.max(when ?? ac.currentTime, t + 0.03);
      const gone = r + release * 6 + 0.05;
      if (gone >= naturalEnd) return; // it will have faded on its own by then
      damper.gain.setTargetAtTime(0, r, release);
      stopAt(gone);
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

// ---------- Drums ----------

/** One hit on the drum kit: pitched sine thumps for the skins, shaped noise for snare wires and cymbals. */
export function hit(drum: DrumId, velocity: number, at?: number): Voice {
  const ac = audio();
  const t = Math.max(at ?? 0, ac.currentTime);
  const out = ac.createGain();
  out.connect(bus);
  const sources: Source[] = [];
  let length = 0.3;

  /** A sine that drops in pitch: the body of a drum. */
  const thump = (from: number, to: number, level: number, tau: number) => {
    const o = osc(ac, "sine", from, t);
    o.frequency.setValueAtTime(from, t);
    o.frequency.exponentialRampToValueAtTime(to, t + tau);
    const g = gain(ac, 0);
    struck(g, t, level * velocity, tau, 0.002);
    o.connect(g);
    g.connect(out);
    sources.push(o);
  };
  /** Filtered noise with its own envelope; `bursts` re-strikes it (a clap is several hands). */
  const hiss = (type: BiquadFilterType, hz: number, level: number, tau: number, bursts = 1) => {
    const n = noiseSource(ac, t);
    const f = filtered(ac, type, hz, type === "bandpass" ? 1.2 : 0.7);
    const g = gain(ac, 0);
    for (let i = 0; i < bursts; i++) g.gain.setValueAtTime(level * velocity, t + i * 0.011);
    g.gain.setTargetAtTime(0, t + (bursts - 1) * 0.011, tau);
    n.connect(f);
    f.connect(g);
    g.connect(out);
    sources.push(n);
  };

  switch (drum) {
    case "kick":
      thump(150, 46, 1, 0.085);
      length = 0.6;
      break;
    case "snare":
      thump(200, 150, 0.35, 0.04);
      hiss("highpass", 1600, 0.4, 0.06);
      length = 0.45;
      break;
    case "hat":
      hiss("highpass", 8000, 0.22, 0.016);
      length = 0.15;
      break;
    case "openhat":
      hiss("highpass", 7000, 0.2, 0.1);
      length = 0.7;
      break;
    case "tom":
      thump(190, 105, 0.7, 0.12);
      length = 0.8;
      break;
    case "clap":
      hiss("bandpass", 1400, 0.5, 0.07, 3);
      length = 0.55;
      break;
    case "crash":
      hiss("highpass", 5000, 0.22, 0.42);
      length = 2.6;
      break;
  }
  sources.forEach((s) => s.stop(t + length));
  sources[0].onended = () => out.disconnect();

  return {
    release() {},
    kill() {
      const now = ac.currentTime;
      out.gain.setTargetAtTime(0, now, 0.015);
      for (const s of sources) {
        try {
          s.stop(now + 0.1);
        } catch {
          /* already stopped */
        }
      }
    },
  };
}

// ---------- Player ----------

export interface Player {
  play(from?: number): void;
  pause(): void;
  seek(seconds: number): void;
  /** Where the music is now, in seconds; follows the audio clock while playing. */
  position(): number;
  readonly playing: boolean;
}

/** What a track sounds like right now; asked for each note, so instruments and mutes can change mid-song. */
export type Mix = (track: number) => { instrument: InstrumentId; muted: boolean };

/**
 * Plays a song's notes. Notes are handed to the audio clock a fraction of a second ahead,
 * so timing stays exact however busy the page is. `onEnd` fires when the piece has finished.
 */
export function createPlayer(notes: TimedNote[], duration: number, mix: Mix, onEnd: () => void): Player {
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
      const { instrument, muted } = mix(n.track);
      if (muted) continue;
      // No player lands every note exactly on the grid or strikes twice with the same force.
      const at = Math.max(now, t0 + n.start - offset + (Math.random() - 0.5) * (n.drum ? 0.008 : 0.018));
      const end = at + (n.end - n.start);
      const velocity = clamp(n.velocity * (0.93 + Math.random() * 0.14), 0.05, 1);
      sounding.push({ voice: n.drum ? hit(n.drum, velocity, at) : strike(instrument, n.midi, velocity, at, end), end });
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
