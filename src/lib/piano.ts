// The piano's keys, the saved song format, and the reader for what Claude composes.
import { uid } from "./storage";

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

// ---------- Songs ----------

export type Hand = "R" | "L";

export interface SongNote {
  /** Pitch, e.g. "C4" (middle C), "F#3". */
  n: string;
  /** Start, in beats from the beginning of the piece. */
  t: number;
  /** Length, in beats. */
  d: number;
  /** How hard the key is struck, 0–1. */
  v: number;
  /** Which hand plays it. */
  h: Hand;
}

/** A piece as it is saved, exported and imported. Times are in beats, so changing `tempo` just works. */
export interface Song {
  app: "universal-explorer";
  type: "piano-song";
  version: 1;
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
  notes: SongNote[];
}

const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));
const round = (x: number) => Math.round(x * 10000) / 10000;
const num = (x: unknown): x is number => typeof x === "number" && Number.isFinite(x);
const text = (x: unknown, max: number) => (typeof x === "string" ? x.trim().slice(0, max) : "");

const byStart = (a: SongNote, b: SongNote) => a.t - b.t || midiOf(a.n)! - midiOf(b.n)!;

/** Length of the written music in beats (to the end of the last note). */
export const songBeats = (song: Song) => song.notes.reduce((m, n) => Math.max(m, n.t + n.d), 0);
export const songSeconds = (song: Song) => (songBeats(song) * 60) / song.tempo;

/**
 * Read Claude's composition into a song. The reply is JSON written bar by bar, with repeated
 * sections named once and ordered by `form`:
 *   { title, key, tempo, beatsPerBar, about, sections: { A: [ { rh: [[beat, "C4 E4", dur, vel?]…], lh: […] }… ] }, form: ["A","B","A"] }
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
  let tempo = clamp(Number(raw.tempo) || 90, 30, 240);
  const sections: Record<string, unknown> = raw.sections && typeof raw.sections === "object" ? raw.sections : {};
  const named = Array.isArray(raw.form) ? (raw.form as unknown[]).filter((k): k is string => typeof k === "string" && Array.isArray(sections[k])) : [];
  const form = named.length ? named : Object.keys(sections);

  const notes: SongNote[] = [];
  const seen = new Set<string>();
  let bar = 0;
  for (const name of form) {
    const bars = sections[name];
    if (!Array.isArray(bars)) continue;
    for (const content of bars) {
      for (const [hand, field] of [["R", "rh"], ["L", "lh"]] as const) {
        const events: unknown = content?.[field];
        if (!Array.isArray(events)) continue;
        for (const ev of events) {
          if (!Array.isArray(ev)) continue;
          const [beat, pitches, dur, vel] = ev as unknown[];
          if (!num(beat) || typeof pitches !== "string" || !num(dur) || dur <= 0) continue;
          // A velocity above 1 is a MIDI-style 1–127.
          const v = num(vel) ? (vel > 1 ? vel / 127 : vel) : hand === "R" ? 0.6 : 0.5;
          const t = round(bar * beatsPerBar + clamp(beat, 0, beatsPerBar * 2));
          for (const p of pitches.split(/[\s,+]+/)) {
            const midi = midiOf(p);
            if (midi === null) continue;
            const n = noteName(fold(midi));
            if (seen.has(`${n}@${t}`)) continue;
            seen.add(`${n}@${t}`);
            notes.push({ n, t, d: round(clamp(dur, 0.05, 64)), v: round(clamp(v, 0.1, 1)), h: hand });
          }
        }
      }
      bar++;
    }
  }
  if (!notes.length) throw new Error("empty");
  notes.sort(byStart);

  const song: Song = {
    app: "universal-explorer",
    type: "piano-song",
    version: 1,
    id: uid(),
    title: text(raw.title, 80) || "Untitled",
    prompt: req.prompt,
    ...(text(raw.about, 400) ? { about: text(raw.about, 400) } : {}),
    ...(text(raw.key, 30) ? { key: text(raw.key, 30) } : {}),
    tempo: Math.round(tempo),
    beatsPerBar,
    createdAt: new Date().toISOString(),
    notes,
  };

  // They asked for a length. If the piece came out a little long or short, nudge the tempo to land on it;
  // if it is far off, leave the music as it was written rather than distort it.
  const ratio = songSeconds(song) / req.seconds;
  if (ratio > 0.85 && ratio < 1.18) song.tempo = clamp(Math.round(tempo * ratio), 30, 240);
  return song;
}

/** Validate a song from a file or from storage. Returns null when it isn't one. */
export function readSong(x: unknown): Song | null {
  if (!x || typeof x !== "object") return null;
  const s = x as Partial<Song>;
  if (s.type !== "piano-song" || !Array.isArray(s.notes)) return null;
  const notes: SongNote[] = [];
  for (const n of s.notes as Partial<SongNote>[]) {
    if (!n || typeof n.n !== "string" || !num(n.t) || !num(n.d) || n.t < 0 || n.d <= 0) continue;
    const midi = midiOf(n.n);
    if (midi === null) continue;
    notes.push({ n: noteName(fold(midi)), t: n.t, d: n.d, v: clamp(num(n.v) ? n.v : 0.6, 0.1, 1), h: n.h === "L" ? "L" : "R" });
  }
  if (!notes.length) return null;
  notes.sort(byStart);
  return {
    app: "universal-explorer",
    type: "piano-song",
    version: 1,
    id: text(s.id, 40) || uid(),
    title: text(s.title, 80) || "Untitled",
    prompt: text(s.prompt, 600),
    ...(text(s.about, 400) ? { about: text(s.about, 400) } : {}),
    ...(text(s.key, 30) ? { key: text(s.key, 30) } : {}),
    tempo: clamp(num(s.tempo) ? s.tempo : 90, 30, 240),
    beatsPerBar: clamp(num(s.beatsPerBar) ? Math.round(s.beatsPerBar) : 4, 1, 12),
    createdAt: text(s.createdAt, 40) || new Date().toISOString(),
    notes,
  };
}

/** The song as a JSON file: readable header, one note per line. */
export function serializeSong(song: Song): string {
  const { notes, ...head } = song;
  const top = JSON.stringify(head, null, 2).replace(/\n}$/, "");
  return `${top},\n  "notes": [\n${notes.map((n) => `    ${JSON.stringify(n)}`).join(",\n")}\n  ]\n}\n`;
}

// ---------- Playback timing ----------

export interface TimedNote {
  midi: number;
  /** Seconds from the start of the piece. */
  start: number;
  end: number;
  /** When the key comes back up: a touch before `end`, so a repeated note is visibly struck again. */
  keyUp: number;
  velocity: number;
  hand: Hand;
}

/** Beats → seconds, sorted by start. `duration` leaves a moment for the last notes to ring. */
export function toTimed(song: Song): { notes: TimedNote[]; duration: number } {
  const spb = 60 / song.tempo;
  const notes: TimedNote[] = [];
  for (const n of song.notes) {
    const midi = midiOf(n.n);
    if (midi === null) continue;
    const start = n.t * spb;
    const len = n.d * spb;
    notes.push({ midi, start, end: start + len, keyUp: start + Math.max(0.05, len - Math.min(0.07, len * 0.25)), velocity: n.v, hand: n.h });
  }
  notes.sort((a, b) => a.start - b.start);
  return { notes, duration: notes.reduce((m, n) => Math.max(m, n.end), 0) + 1 };
}

export const formatTime = (sec: number) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, "0")}`;
