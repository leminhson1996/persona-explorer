// The keyboard's keys and instruments, the saved song format, and the reader for what Claude composes.
import { uid } from "./storage";
import type { Bi } from "./i18n";

// ---------- Keys ----------

/** The on-screen keyboard runs C2–C7: five octaves, 61 keys. */
export const LOW = 36;
export const HIGH = 96;

const NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const STEP: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };

/** MIDI number → scientific pitch name (60 → "C4", middle C). */
export const noteName = (midi: number) => `${NAMES[midi % 12]}${Math.floor(midi / 12) - 1}`;

/** "C4", "F#3", "Bb5" → MIDI number, or null when it isn't a pitch. */
export function midiOf(name: string): number | null {
  const m = /^([A-Ga-g])([#♯b♭]{0,2})(-?\d)$/.exec(name.trim());
  if (!m) return null;
  let v = STEP[m[1].toUpperCase()] + 12 * (Number(m[3]) + 1);
  for (const c of m[2]) v += c === "#" || c === "♯" ? 1 : -1;
  return v;
}

/** Bring a pitch onto the keyboard by octaves, so every note has a key to press. */
const fold = (midi: number) => {
  while (midi < LOW) midi += 12;
  while (midi > HIGH) midi -= 12;
  return midi;
};

export interface KeyInfo {
  midi: number;
  black: boolean;
  /** White keys: their index from the left. Black keys: the index of the white key to their right. */
  x: number;
}

export const KEYS: KeyInfo[] = (() => {
  const keys: KeyInfo[] = [];
  let white = 0;
  for (let midi = LOW; midi <= HIGH; midi++) {
    const black = [1, 3, 6, 8, 10].includes(midi % 12);
    keys.push({ midi, black, x: black ? white : white++ });
  }
  return keys;
})();
export const WHITE_COUNT = KEYS.filter((k) => !k.black).length;

/**
 * Computer keys → semitones above the base C. Two rows, each laid out like a piano:
 * Z X C V B N M are white keys with S D G H J as the black keys above them; Q W E R T Y U the octave above.
 * Physical key codes, so it works the same with Telex or any other input method switched on.
 */
export const KEY_OFFSETS: Record<string, number> = {
  KeyZ: 0, KeyS: 1, KeyX: 2, KeyD: 3, KeyC: 4, KeyV: 5, KeyG: 6, KeyB: 7, KeyH: 8, KeyN: 9, KeyJ: 10, KeyM: 11,
  Comma: 12, KeyL: 13, Period: 14, Semicolon: 15, Slash: 16,
  KeyQ: 12, Digit2: 13, KeyW: 14, Digit3: 15, KeyE: 16, KeyR: 17, Digit5: 18, KeyT: 19, Digit6: 20, KeyY: 21, Digit7: 22, KeyU: 23,
  KeyI: 24, Digit9: 25, KeyO: 26, Digit0: 27, KeyP: 28, BracketLeft: 29, Equal: 30, BracketRight: 31,
};

const CODE_LABEL: Record<string, string> = { Comma: ",", Period: ".", Semicolon: ";", Slash: "/", BracketLeft: "[", BracketRight: "]", Equal: "=" };
/** Semitone offset → the letter printed on the key (the upper row wins where both rows reach a note). */
export const OFFSET_LABEL: Record<number, string> = (() => {
  const out: Record<number, string> = {};
  for (const [code, off] of Object.entries(KEY_OFFSETS)) {
    const label = CODE_LABEL[code] ?? code.replace(/^Key|^Digit/, "");
    if (!(off in out) || /^Key[QWERTYUIOP]$|^Digit/.test(code)) out[off] = label;
  }
  return out;
})();
export const MAX_OFFSET = Math.max(...Object.values(KEY_OFFSETS));

// ---------- Instruments ----------

/** The voices the keyboard can switch between. All are synthesized in src/lib/pianoAudio.ts. */
export const INSTRUMENTS = [
  { id: "piano", icon: "🎹", label: { en: "Piano", vi: "Piano" } },
  { id: "epiano", icon: "🎛", label: { en: "Electric piano", vi: "Piano điện" } },
  { id: "organ", icon: "⛪", label: { en: "Organ", vi: "Organ" } },
  { id: "strings", icon: "🎻", label: { en: "Strings", vi: "Dàn dây" } },
  { id: "flute", icon: "🪈", label: { en: "Flute", vi: "Sáo" } },
  { id: "brass", icon: "🎺", label: { en: "Brass", vi: "Kèn đồng" } },
  { id: "guitar", icon: "🎸", label: { en: "Guitar", vi: "Ghi-ta" } },
  { id: "zither", icon: "🪕", label: { en: "Zither", vi: "Đàn tranh" } },
  { id: "bass", icon: "🎚", label: { en: "Bass", vi: "Bass" } },
  { id: "musicbox", icon: "🔔", label: { en: "Music box", vi: "Hộp nhạc" } },
  { id: "marimba", icon: "🪵", label: { en: "Marimba", vi: "Marimba" } },
] as const satisfies readonly { id: string; icon: string; label: Bi }[];
export type MelodicId = (typeof INSTRUMENTS)[number]["id"];
/** A track plays one melodic instrument, or the drum kit. */
export type InstrumentId = MelodicId | "drums";

export const DRUMS = [
  { id: "kick", label: { en: "Kick", vi: "Trống bass" } },
  { id: "snare", label: { en: "Snare", vi: "Trống lẫy" } },
  { id: "hat", label: { en: "Hi-hat", vi: "Hi-hat" } },
  { id: "openhat", label: { en: "Open hat", vi: "Hi-hat mở" } },
  { id: "tom", label: { en: "Tom", vi: "Tom" } },
  { id: "clap", label: { en: "Clap", vi: "Vỗ tay" } },
  { id: "crash", label: { en: "Crash", vi: "Chũm chọe" } },
] as const satisfies readonly { id: string; label: Bi }[];
export type DrumId = (typeof DRUMS)[number]["id"];
export const DRUM_KIT: { icon: string; label: Bi } = { icon: "🥁", label: { en: "Drums", vi: "Trống" } };

const isMelodic = (x: unknown): x is MelodicId => INSTRUMENTS.some((i) => i.id === x);
const isDrum = (x: unknown): x is DrumId => DRUMS.some((d) => d.id === x);

/** Whatever name the composer used for an instrument → one we can play. */
function instrumentOf(x: unknown): InstrumentId {
  const s = typeof x === "string" ? x.toLowerCase().replace(/[^a-z]/g, "") : "";
  if (isMelodic(s)) return s;
  if (/drum|perc|kit/.test(s)) return "drums";
  if (/rhodes|electricpiano|epiano|keys/.test(s)) return "epiano";
  if (/violin|viola|cello|string|orchestra/.test(s)) return "strings";
  if (/trumpet|horn|sax|trombone|brass/.test(s)) return "brass";
  if (/flute|sao|whistle|clarinet|oboe|wood/.test(s)) return "flute";
  if (/tranh|harp|koto|zither|pluck/.test(s)) return "zither";
  if (/guitar/.test(s)) return "guitar";
  if (/bass/.test(s)) return "bass";
  if (/bell|celesta|vibra|glock|musicbox/.test(s)) return "musicbox";
  if (/marimba|xylo|kalimba/.test(s)) return "marimba";
  if (/organ/.test(s)) return "organ";
  return "piano";
}

function drumOf(x: string): DrumId | null {
  const s = x.toLowerCase().replace(/[^a-z]/g, "");
  if (isDrum(s)) return s;
  if (/^(bd|bass|bassdrum)$/.test(s)) return "kick";
  if (/^(sd|rim|rimshot)$/.test(s)) return "snare";
  if (/open/.test(s)) return "openhat";
  if (/hat|hh|ride|shaker/.test(s)) return "hat";
  if (/tom/.test(s)) return "tom";
  if (/crash|cymbal/.test(s)) return "crash";
  return null;
}

// ---------- Songs ----------

export interface SongNote {
  /** Pitch, e.g. "C4" (middle C), "F#3". On a drum track: "kick", "snare", "hat", "openhat", "tom", "clap", "crash". */
  n: string;
  /** Start, in beats from the beginning of the piece. */
  t: number;
  /** Length, in beats. */
  d: number;
  /** How hard it is struck, 0–1. */
  v: number;
}

/** One player in the ensemble. */
export interface Track {
  name: string;
  instrument: InstrumentId;
  notes: SongNote[];
}

/** A piece as it is saved, exported and imported. Times are in beats, so changing `tempo` just works. */
export interface Song {
  app: "universal-explorer";
  type: "piano-song";
  version: 2;
  id: string;
  title: string;
  /** What the person asked for. */
  prompt: string;
  /** The composer's one line about the piece. */
  about?: string;
  key?: string;
  /** Quarter-note beats per minute. */
  tempo: number;
  beatsPerBar: number;
  createdAt: string;
  tracks: Track[];
}

const MAX_TRACKS = 8;
const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));
const round = (x: number) => Math.round(x * 10000) / 10000;
const num = (x: unknown): x is number => typeof x === "number" && Number.isFinite(x);
const text = (x: unknown, max: number) => (typeof x === "string" ? x.trim().slice(0, max) : "");
const byStart = (a: SongNote, b: SongNote) => a.t - b.t;

/** A note name as this track can play it: a drum for the kit, a pitch on the keyboard for the rest. */
const playable = (name: string, instrument: InstrumentId): string | null => {
  if (instrument === "drums") return drumOf(name);
  const midi = midiOf(name);
  return midi === null ? null : noteName(fold(midi));
};

/** Length of the written music in beats (to the end of the last note). */
export const songBeats = (song: Song) => song.tracks.reduce((m, tr) => tr.notes.reduce((x, n) => Math.max(x, n.t + n.d), m), 0);
export const songSeconds = (song: Song) => (songBeats(song) * 60) / song.tempo;
export const noteCount = (song: Song) => song.tracks.reduce((n, tr) => n + tr.notes.length, 0);

/**
 * Read Claude's composition into a song. The reply is JSON written bar by bar, with repeated
 * sections named once and ordered by `form`, and one list of notes per track in every bar:
 *   { title, key, tempo, beatsPerBar, about, tracks: { lead: "flute", keys: "piano", drums: "drums" },
 *     sections: { A: [ { lead: [[beat, "C5", dur, vel?]…], keys: […], drums: [[0, "kick hat"]…] }… ] }, form: ["A","B","A"] }
 * Throws "no-json" | "bad-json" | "empty" when there is no music to be found in it.
 */
export function parseComposition(reply: string, req: { prompt: string; seconds: number }): Song {
  const a = reply.indexOf("{");
  const b = reply.lastIndexOf("}");
  if (a === -1 || b <= a) throw new Error("no-json");
  let raw: any;
  try {
    raw = JSON.parse(reply.slice(a, b + 1));
  } catch {
    throw new Error("bad-json");
  }

  const beatsPerBar = clamp(Math.round(Number(raw.beatsPerBar)) || 4, 1, 12);
  const tempo = clamp(Number(raw.tempo) || 90, 30, 240);
  const sections: Record<string, unknown> = raw.sections && typeof raw.sections === "object" ? raw.sections : {};
  const named = Array.isArray(raw.form) ? (raw.form as unknown[]).filter((k): k is string => typeof k === "string" && Array.isArray(sections[k])) : [];
  const form = named.length ? named : Object.keys(sections);

  // No track list means the two-hand piano layout: rh and lh.
  const declared: Record<string, unknown> = raw.tracks && typeof raw.tracks === "object" && !Array.isArray(raw.tracks) ? raw.tracks : { rh: "piano", lh: "piano" };
  const parts = Object.entries(declared).slice(0, MAX_TRACKS).map(([field, inst]) => ({
    field,
    track: { name: field.replace(/[_-]+/g, " ").slice(0, 24), instrument: instrumentOf(inst), notes: [] } as Track,
    seen: new Set<string>(),
  }));

  let bar = 0;
  for (const name of form) {
    const bars = sections[name];
    if (!Array.isArray(bars)) continue;
    for (const content of bars) {
      for (const { field, track, seen } of parts) {
        const events: unknown = content?.[field];
        if (!Array.isArray(events)) continue;
        const drums = track.instrument === "drums";
        for (const ev of events) {
          if (!Array.isArray(ev)) continue;
          const [beat, names, dur, vel] = ev as unknown[];
          if (!num(beat) || typeof names !== "string") continue;
          // Drum hits have no length to speak of, so theirs may be left out.
          const d = num(dur) && dur > 0 ? dur : drums ? 0.25 : null;
          if (d === null) continue;
          // A velocity above 1 is a MIDI-style 1–127.
          const v = num(vel) ? (vel > 1 ? vel / 127 : vel) : 0.6;
          const t = round(bar * beatsPerBar + clamp(beat, 0, beatsPerBar * 2));
          for (const p of names.split(/[\s,+]+/)) {
            const n = playable(p, track.instrument);
            if (n === null || seen.has(`${n}@${t}`)) continue;
            seen.add(`${n}@${t}`);
            track.notes.push({ n, t, d: round(clamp(d, 0.05, 64)), v: round(clamp(v, 0.1, 1)) });
          }
        }
      }
      bar++;
    }
  }
  const tracks = parts.map((p) => p.track).filter((tr) => tr.notes.length);
  if (!tracks.length) throw new Error("empty");
  tracks.forEach((tr) => tr.notes.sort(byStart));

  const song: Song = {
    app: "universal-explorer",
    type: "piano-song",
    version: 2,
    id: uid(),
    title: text(raw.title, 80) || "Untitled",
    prompt: req.prompt,
    ...(text(raw.about, 400) ? { about: text(raw.about, 400) } : {}),
    ...(text(raw.key, 30) ? { key: text(raw.key, 30) } : {}),
    tempo: Math.round(tempo),
    beatsPerBar,
    createdAt: new Date().toISOString(),
    tracks,
  };

  // They asked for a length. If the piece came out a little long or short, nudge the tempo to land on it;
  // if it is far off, leave the music as it was written rather than distort it.
  const ratio = songSeconds(song) / req.seconds;
  if (ratio > 0.85 && ratio < 1.18) song.tempo = clamp(Math.round(tempo * ratio), 30, 240);
  return song;
}

/**
 * Validate a song from a file or from storage. Returns null when it isn't one.
 * Version 1 files (a flat `notes` list with a hand on each note) become two piano tracks.
 */
export function readSong(x: unknown): Song | null {
  if (!x || typeof x !== "object") return null;
  const s = x as Partial<Song> & { notes?: unknown };
  if (s.type !== "piano-song") return null;

  let source: { name: string; instrument: InstrumentId; notes: unknown[] }[];
  if (Array.isArray(s.tracks)) {
    source = (s.tracks as Partial<Track>[]).slice(0, MAX_TRACKS).map((tr, i) => ({
      name: text(tr?.name, 24) || `${i + 1}`,
      instrument: instrumentOf(tr?.instrument),
      notes: Array.isArray(tr?.notes) ? tr.notes : [],
    }));
  } else if (Array.isArray(s.notes)) {
    const hand = (h: string) => (s.notes as { h?: string }[]).filter((n) => (n?.h === "L" ? "L" : "R") === h);
    source = [{ name: "right hand", instrument: "piano", notes: hand("R") }, { name: "left hand", instrument: "piano", notes: hand("L") }];
  } else return null;

  const tracks: Track[] = [];
  for (const src of source) {
    const notes: SongNote[] = [];
    for (const n of src.notes as Partial<SongNote>[]) {
      if (!n || typeof n.n !== "string" || !num(n.t) || !num(n.d) || n.t < 0 || n.d <= 0) continue;
      const name = playable(n.n, src.instrument);
      if (name !== null) notes.push({ n: name, t: n.t, d: n.d, v: clamp(num(n.v) ? n.v : 0.6, 0.1, 1) });
    }
    if (notes.length) tracks.push({ name: src.name, instrument: src.instrument, notes: notes.sort(byStart) });
  }
  if (!tracks.length) return null;
  return {
    app: "universal-explorer",
    type: "piano-song",
    version: 2,
    id: text(s.id, 40) || uid(),
    title: text(s.title, 80) || "Untitled",
    prompt: text(s.prompt, 600),
    ...(text(s.about, 400) ? { about: text(s.about, 400) } : {}),
    ...(text(s.key, 30) ? { key: text(s.key, 30) } : {}),
    tempo: clamp(num(s.tempo) ? s.tempo : 90, 30, 240),
    beatsPerBar: clamp(num(s.beatsPerBar) ? Math.round(s.beatsPerBar) : 4, 1, 12),
    createdAt: text(s.createdAt, 40) || new Date().toISOString(),
    tracks,
  };
}

/** The song as a JSON file: readable header, then each track with one note per line. */
export function serializeSong(song: Song): string {
  const { tracks, ...head } = song;
  const top = JSON.stringify(head, null, 2).replace(/\n}$/, "");
  const body = tracks.map(
    (tr) =>
      `    {\n      "name": ${JSON.stringify(tr.name)},\n      "instrument": ${JSON.stringify(tr.instrument)},\n      "notes": [\n${tr.notes.map((n) => `        ${JSON.stringify(n)}`).join(",\n")}\n      ]\n    }`,
  );
  return `${top},\n  "tracks": [\n${body.join(",\n")}\n  ]\n}\n`;
}

// ---------- Playback timing ----------

export interface TimedNote {
  /** The key it presses; -1 for a drum hit. */
  midi: number;
  drum?: DrumId;
  /** Index of its track in the song. */
  track: number;
  /** Seconds from the start of the piece. */
  start: number;
  end: number;
  /** When the key comes back up: a touch before `end`, so a repeated note is visibly struck again. */
  keyUp: number;
  velocity: number;
}

/** Beats → seconds, all tracks together, sorted by start. `duration` leaves a moment for the last notes to ring. */
export function toTimed(song: Song): { notes: TimedNote[]; duration: number } {
  const spb = 60 / song.tempo;
  const notes: TimedNote[] = [];
  song.tracks.forEach((tr, track) => {
    for (const n of tr.notes) {
      const start = n.t * spb;
      if (tr.instrument === "drums") {
        const drum = drumOf(n.n);
        if (drum) notes.push({ midi: -1, drum, track, start, end: start + 0.1, keyUp: start + 0.09, velocity: n.v });
        continue;
      }
      const midi = midiOf(n.n);
      if (midi === null) continue;
      const len = n.d * spb;
      notes.push({ midi, track, start, end: start + len, keyUp: start + Math.max(0.05, len - Math.min(0.07, len * 0.25)), velocity: n.v });
    }
  });
  notes.sort((a, b) => a.start - b.start);
  return { notes, duration: notes.reduce((m, n) => Math.max(m, n.end), 0) + 1 };
}

export const formatTime = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, "0")}`;
