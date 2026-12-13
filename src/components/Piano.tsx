import { useEffect, useMemo, useRef, useState } from "react";
import { useT, type Bi } from "../lib/i18n";
import { uid } from "../lib/storage";
import { composer, useCompose } from "../lib/composeStore";
import {
  DRUMS,
  DRUM_KIT,
  HIGH,
  INSTRUMENTS,
  KEYS,
  KEY_OFFSETS,
  LOW,
  MAX_OFFSET,
  OFFSET_LABEL,
  WHITE_COUNT,
  formatTime,
  noteCount,
  noteName,
  readSong,
  serializeSong,
  songSeconds,
  toTimed,
  type DrumId,
  type InstrumentId,
  type MelodicId,
  type Song,
} from "../lib/piano";
import { createPlayer, getVolume, hit, setVolume, strike, unlockAudio, type Mix, type Player, type Voice } from "../lib/pianoAudio";

const L = {
  title: { en: "Keyboard", vi: "Đàn organ" },
  intro: {
    en: "Pick a sound, then click the keys (lower on the key is louder) or play on your keyboard: Z X C V B N M is one octave of white keys (S D G H J the black ones), Q W E R T Y U the octave above. ← → move an octave.",
    vi: "Chọn một tiếng đàn, rồi bấm vào phím (bấm càng gần mép dưới càng to) hoặc gõ trên bàn phím: Z X C V B N M là một quãng tám phím trắng (S D G H J là phím đen), Q W E R T Y U là quãng tám kế trên. ← → để dời một quãng tám.",
  },
  voice: { en: "Sound", vi: "Tiếng đàn" },
  mute: { en: "Mute {name}", vi: "Tắt tiếng {name}" },
  unmute: { en: "Unmute {name}", vi: "Bật tiếng {name}" },
  instrumentOf: { en: "Instrument for {name}", vi: "Nhạc cụ cho bè {name}" },
  mixHint: { en: "Each part lights the keys in its own colour. Change its instrument or mute it while the music plays.", vi: "Mỗi bè làm sáng phím bằng màu riêng. Bạn có thể đổi nhạc cụ hoặc tắt tiếng từng bè ngay khi nhạc đang chạy." },
  octave: { en: "Keyboard starts at", vi: "Bàn phím bắt đầu từ" },
  lower: { en: "Octave down", vi: "Xuống một quãng tám" },
  higher: { en: "Octave up", vi: "Lên một quãng tám" },
  volume: { en: "Volume", vi: "Âm lượng" },
  play: { en: "Play", vi: "Phát" },
  pause: { en: "Pause", vi: "Tạm dừng" },
  stop: { en: "Stop", vi: "Dừng" },
  position: { en: "Position", vi: "Vị trí" },

  composeTitle: { en: "Compose with AI", vi: "Soạn nhạc bằng AI" },
  composeIntro: {
    en: "Describe the music you'd like — mood, pace, style, an image — and Claude writes and arranges an original wordless piece for a small band. The keys play it back as if the players were at the keyboard.",
    vi: "Hãy tả bản nhạc bạn muốn — cảm xúc, nhịp độ, phong cách, một hình ảnh — và Claude sẽ viết rồi phối một bản nhạc không lời hoàn toàn mới cho một nhóm nhạc cụ. Các phím đàn sẽ tự chơi lại như có các nhạc công đang ngồi trước đàn.",
  },
  describe: { en: "What should it sound like?", vi: "Giai điệu như thế nào?" },
  placeholder: {
    en: "e.g. Slow and tender, like rain on the window late at night, a little sad but hopeful at the end…",
    vi: "Ví dụ: Chậm rãi, dịu dàng như mưa rơi ngoài cửa sổ lúc đêm khuya, hơi buồn nhưng cuối bài le lói hy vọng…",
  },
  ensemble: { en: "Instruments", vi: "Nhạc cụ" },
  ensembleHint: { en: "Pick the players, or leave it empty and let Claude choose.", vi: "Chọn các nhạc cụ tham gia, hoặc để trống cho Claude tự chọn." },
  length: { en: "Length", vi: "Thời lượng" },
  compose: { en: "Compose", vi: "Soạn nhạc" },
  composeAgain: { en: "Compose another", vi: "Soạn bản khác" },
  composing: { en: "Claude is writing the piece…", vi: "Claude đang viết bản nhạc…" },
  barsSoFar: { en: "{n} bars so far", vi: "đã viết {n} ô nhịp" },
  cancel: { en: "Stop", vi: "Dừng" },
  unreadable: {
    en: "Claude's reply couldn't be read as music this time. Please try again.",
    vi: "Lần này không đọc được bản nhạc Claude trả về. Bạn thử lại nhé.",
  },
  draft: { en: "Just composed · not saved yet", vi: "Vừa soạn xong · chưa lưu" },
  save: { en: "Save", vi: "Lưu lại" },
  saved: { en: "Saved ✓", vi: "Đã lưu ✓" },
  discard: { en: "Discard", vi: "Bỏ" },
  download: { en: "Download JSON", vi: "Tải JSON" },

  libraryTitle: { en: "Saved pieces", vi: "Bản nhạc đã lưu" },
  empty: { en: "Nothing saved yet. Compose a piece, or open a JSON file you saved earlier.", vi: "Chưa có bản nhạc nào. Hãy soạn một bản, hoặc mở tệp JSON bạn đã lưu trước đây." },
  importJson: { en: "Open JSON…", vi: "Mở tệp JSON…" },
  importFailed: { en: "That file isn't a piano piece from this app.", vi: "Tệp này không phải bản nhạc piano của ứng dụng." },
  remove: { en: "Delete", vi: "Xoá" },
  confirmRemove: { en: "Delete “{title}”?", vi: "Xoá “{title}”?" },
  bpm: { en: "bpm", vi: "nhịp/phút" },
  notes: { en: "notes", vi: "nốt" },
} satisfies Record<string, Bi>;

const SUGGESTIONS: Bi[] = [
  { en: "Slow, tender, rain at night", vi: "Chậm, dịu dàng, mưa đêm" },
  { en: "Bright and playful, a spring morning", vi: "Tươi vui, tinh nghịch, sáng mùa xuân" },
  { en: "Still and spacious, for meditation", vi: "Tĩnh lặng, khoáng đạt, để thiền" },
  { en: "Grand and stirring, like a film score", vi: "Hùng tráng, cuốn hút như nhạc phim" },
  { en: "A wistful waltz, old memories", vi: "Điệu valse man mác, ký ức xưa" },
  { en: "A lullaby under the stars", vi: "Khúc hát ru dưới trời sao" },
];

const LENGTHS = [20, 30, 45, 60, 90, 120, 180];
const lengthLabel = (s: number, vi: boolean) =>
  s < 60 ? `${s} ${vi ? "giây" : "sec"}` : `${Math.floor(s / 60)} ${vi ? "phút" : "min"}${s % 60 ? ` ${s % 60}` : ""}`;

/** What the music is pressing right now: key → the track pressing it, and the drums being hit. */
interface Lit {
  keys: ReadonlyMap<number, number>;
  drums: ReadonlySet<DrumId>;
}
const NOTHING_LIT: Lit = { keys: new Map(), drums: new Set() };
const TRACK_COLORS = 6;
const instrumentMeta = (id: InstrumentId) => INSTRUMENTS.find((i) => i.id === id) ?? DRUM_KIT;
/** The computer keyboard can start at C2, C3 or C4 (its 32 keys must fit on the piano). */
const BASES = [36, 48, 60].filter((b) => b >= LOW && b + MAX_OFFSET <= HIGH);

const typingInField = (e: KeyboardEvent) => {
  const el = e.target as HTMLElement | null;
  return !!el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT" || el.isContentEditable);
};

function downloadSong(song: Song) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([serializeSong(song)], { type: "application/json" }));
  const slug = song.title.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/gi, "d").replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").toLowerCase();
  a.download = `piano-${slug || "song"}.json`;
  a.click();
  URL.revokeObjectURL(a.href);
}

interface Props {
  songs: Song[];
  onChange: (songs: Song[]) => void;
}

export default function Piano({ songs, onChange }: Props) {
  const { lang, tr } = useT();
  const compose = useCompose();

  // ---------- Playing by hand ----------

  const [base, setBase] = useState(48);
  const [voice, setVoice] = useState<MelodicId>("piano");
  const voiceRef = useRef(voice);
  voiceRef.current = voice;
  const [pads, setPads] = useState<ReadonlySet<DrumId>>(new Set());
  const [held, setHeld] = useState<ReadonlySet<number>>(new Set());
  const voices = useRef(new Map<number, Voice>());
  const codes = useRef(new Map<string, number>()); // computer key → the note it is holding
  const pointers = useRef(new Map<number, number>()); // pointer → the note it is holding

  const press = (midi: number, velocity = 0.66 + Math.random() * 0.14) => {
    if (voices.current.has(midi)) return;
    voices.current.set(midi, strike(voiceRef.current, midi, velocity));
    setHeld((s) => new Set(s).add(midi));
  };
  const lift = (midi: number) => {
    const v = voices.current.get(midi);
    if (!v) return;
    v.release();
    voices.current.delete(midi);
    setHeld((s) => {
      const next = new Set(s);
      next.delete(midi);
      return next;
    });
  };
  const liftAll = () => {
    voices.current.forEach((v) => v.release());
    voices.current.clear();
    codes.current.clear();
    pointers.current.clear();
    setHeld(new Set());
  };

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey || typingInField(e)) return;
      if (e.code === "ArrowLeft" || e.code === "ArrowRight") {
        e.preventDefault();
        setBase((b) => BASES[Math.min(BASES.length - 1, Math.max(0, BASES.indexOf(b) + (e.code === "ArrowRight" ? 1 : -1)))]);
        return;
      }
      const off = KEY_OFFSETS[e.code];
      if (off === undefined) return;
      e.preventDefault(); // keep "/" and friends from triggering the browser's quick find
      if (e.repeat || codes.current.has(e.code)) return;
      const midi = base + off;
      codes.current.set(e.code, midi);
      press(midi);
    };
    const up = (e: KeyboardEvent) => {
      const midi = codes.current.get(e.code);
      if (midi === undefined) return;
      codes.current.delete(e.code);
      // The same note can be under two keys (e.g. "," and Q): keep it down while either is held.
      if (![...codes.current.values()].includes(midi)) lift(midi);
    };
    const pointerUp = (e: PointerEvent) => {
      const midi = pointers.current.get(e.pointerId);
      if (midi === undefined) return;
      pointers.current.delete(e.pointerId);
      lift(midi);
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    window.addEventListener("pointerup", pointerUp);
    window.addEventListener("pointercancel", pointerUp);
    window.addEventListener("blur", liftAll);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
      window.removeEventListener("pointerup", pointerUp);
      window.removeEventListener("pointercancel", pointerUp);
      window.removeEventListener("blur", liftAll);
    };
  }, [base]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => liftAll, []); // eslint-disable-line react-hooks/exhaustive-deps

  const keyDown = (e: React.PointerEvent<HTMLButtonElement>, midi: number) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    // Touch captures the pointer to the key it landed on; let go so a slide reaches the next keys.
    e.currentTarget.releasePointerCapture?.(e.pointerId);
    pointers.current.set(e.pointerId, midi);
    // Where the finger lands sets the force: near the top of the key is soft, the front edge is loud.
    const box = e.currentTarget.getBoundingClientRect();
    press(midi, 0.35 + 0.6 * Math.min(1, Math.max(0, (e.clientY - box.top) / box.height)));
  };
  const padDown = (drum: DrumId) => {
    hit(drum, 0.85);
    setPads((s) => new Set(s).add(drum));
    setTimeout(() => setPads((s) => {
      const next = new Set(s);
      next.delete(drum);
      return next;
    }), 110);
  };
  /** Sliding across the keys with the button (or finger) down plays each one in turn. */
  const keyEnter = (e: React.PointerEvent, midi: number) => {
    const prev = pointers.current.get(e.pointerId);
    if (prev === undefined || prev === midi) return;
    lift(prev);
    pointers.current.set(e.pointerId, midi);
    press(midi);
  };

  // ---------- Playing a song back ----------

  const [current, setCurrent] = useState<Song | null>(null);
  const [playing, setPlaying] = useState(false);
  const [pos, setPos] = useState(0);
  const [lit, setLit] = useState<Lit>(NOTHING_LIT);
  const [muted, setMuted] = useState<ReadonlySet<number>>(new Set());
  const [volume, setVol] = useState(getVolume);
  // Keyed on the piece and its tempo only: swapping a track's instrument must not restart the music.
  const timed = useMemo(() => (current ? toTimed(current) : null), [current?.id, current?.tempo]); // eslint-disable-line react-hooks/exhaustive-deps
  const mix = useRef<Mix>(() => ({ instrument: "piano", muted: false }));
  mix.current = (track) => ({ instrument: current?.tracks[track]?.instrument ?? "piano", muted: muted.has(track) });
  const player = useRef<Player | null>(null);
  const autoplay = useRef(false);
  const keysRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!timed) return;
    const p = createPlayer(timed.notes, timed.duration, (track) => mix.current(track), () => {
      setPlaying(false);
      setPos(0);
      setLit(NOTHING_LIT);
    });
    player.current = p;
    setPos(0);
    setLit(NOTHING_LIT);
    setMuted(new Set());
    if (autoplay.current) {
      autoplay.current = false;
      p.play(0);
      setPlaying(true);
    }
    return () => {
      p.pause();
      player.current = null;
      setPlaying(false);
    };
  }, [timed]);

  // While it plays, press the keys the music is pressing: follow the audio clock frame by frame.
  useEffect(() => {
    if (!playing || !timed) return;
    let raf = 0;
    let signature = "";
    let shown = -1;
    const frame = () => {
      const p = player.current;
      if (!p) return;
      const t = p.position();
      const keys = new Map<number, number>();
      const drums = new Set<DrumId>();
      for (const n of timed.notes) {
        if (n.start > t) break;
        if (t >= n.keyUp || mix.current(n.track).muted) continue;
        if (n.drum) drums.add(n.drum);
        else keys.set(n.midi, n.track);
      }
      const sig = `${[...keys].join("|")}/${[...drums].join("|")}`;
      if (sig !== signature) {
        signature = sig;
        setLit({ keys, drums });
      }
      if (Math.abs(t - shown) >= 0.1) {
        shown = t;
        setPos(t);
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [playing, timed]);

  const toggle = (song: Song) => {
    unlockAudio(); // inside the click, so the browser allows sound
    keysRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    if (current?.id !== song.id) {
      autoplay.current = true;
      setCurrent(song);
      return;
    }
    const p = player.current;
    if (!p) return;
    if (p.playing) {
      p.pause();
      setPlaying(false);
      setLit(NOTHING_LIT);
    } else {
      p.play();
      setPlaying(true);
    }
  };
  const stop = () => {
    player.current?.pause();
    player.current?.seek(0);
    setPlaying(false);
    setPos(0);
    setLit(NOTHING_LIT);
  };
  const seek = (seconds: number) => {
    player.current?.seek(seconds);
    setPos(seconds);
    if (!playing) setLit(NOTHING_LIT);
  };
  const isPlaying = (song: Song) => playing && current?.id === song.id;

  // ---------- Composing, saving ----------

  const [prompt, setPrompt] = useState(compose.request?.prompt ?? "");
  const [seconds, setSeconds] = useState(compose.request?.seconds ?? 45);
  const [ensemble, setEnsemble] = useState<InstrumentId[]>((compose.request?.instruments as InstrumentId[] | undefined) ?? []);
  const toggleEnsemble = (id: InstrumentId) => setEnsemble((e) => (e.includes(id) ? e.filter((x) => x !== id) : [...e, id]));
  const draft = compose.draft;
  const draftSaved = !!draft && songs.some((s) => s.id === draft.id);

  const startComposing = () => {
    if (draft && current?.id === draft.id && !draftSaved) setCurrent(null);
    void composer.compose(prompt.trim(), seconds, ensemble, lang);
  };
  const saveDraft = () => {
    if (draft && !draftSaved) onChange([...songs, draft]);
  };
  /** Re-orchestrate: give one part of the piece that is loaded a different instrument, and keep the change. */
  const setTrackInstrument = (track: number, instrument: InstrumentId) => {
    if (!current) return;
    const next: Song = { ...current, tracks: current.tracks.map((tr, i) => (i === track ? { ...tr, instrument } : tr)) };
    setCurrent(next);
    if (draft?.id === next.id) composer.setDraft(next);
    if (songs.some((s) => s.id === next.id)) onChange(songs.map((s) => (s.id === next.id ? next : s)));
  };
  const removeSong = (song: Song) => {
    if (!confirm(tr(L.confirmRemove).replace("{title}", song.title))) return;
    if (current?.id === song.id) setCurrent(null);
    onChange(songs.filter((s) => s.id !== song.id));
  };
  const importSong = async (file: File) => {
    let song: Song | null = null;
    try {
      song = readSong(JSON.parse(await file.text()));
    } catch {
      /* not JSON */
    }
    if (!song) return void alert(tr(L.importFailed));
    const id = song.id;
    onChange([...songs, songs.some((s) => s.id === id) ? { ...song, id: uid() } : song]);
  };

  const meta = (song: Song) =>
    [song.key, `${Math.round(song.tempo)} ${tr(L.bpm)}`, formatTime(songSeconds(song)), `${noteCount(song)} ${tr(L.notes)}`].filter(Boolean).join(" · ");
  const band = (song: Song) => song.tracks.map((t) => instrumentMeta(t.instrument).icon).join(" ");
  const composeError = compose.error && (["no-json", "bad-json", "empty"].includes(compose.error) ? tr(L.unreadable) : compose.error);
  const library = [...songs].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return (
    <div className="stack">
      <section className="card">
        <div className="row between">
          <h3>🎹 {tr(L.title)}</h3>
          <div className="row piano-tools">
            <span className="tiny muted">{tr(L.octave)}</span>
            <button className="ghost piano-step" onClick={() => setBase(BASES[Math.max(0, BASES.indexOf(base) - 1)])} disabled={base === BASES[0]} aria-label={tr(L.lower)}>−</button>
            <span className="pill">{noteName(base)}</span>
            <button className="ghost piano-step" onClick={() => setBase(BASES[Math.min(BASES.length - 1, BASES.indexOf(base) + 1)])} disabled={base === BASES[BASES.length - 1]} aria-label={tr(L.higher)}>+</button>
            <label className="row piano-volume">
              <span aria-hidden>🔊</span>
              <input
                type="range" min={0} max={1} step={0.01} value={volume} aria-label={tr(L.volume)}
                onChange={(e) => {
                  setVol(Number(e.target.value));
                  setVolume(Number(e.target.value));
                }}
              />
            </label>
          </div>
        </div>
        <p className="muted small">{tr(L.intro)}</p>

        <div className="chips organ-voices" role="group" aria-label={tr(L.voice)}>
          {INSTRUMENTS.map((i) => (
            <button key={i.id} className={`chip${voice === i.id ? " on" : ""}`} aria-pressed={voice === i.id} onClick={() => setVoice(i.id)}>
              {i.icon} {tr(i.label)}
            </button>
          ))}
        </div>

        <div className="piano-wrap">
          <div className="piano-keys" ref={keysRef} onContextMenu={(e) => e.preventDefault()}>
            {KEYS.map((k) => {
              const track = lit.keys.get(k.midi);
              const down = held.has(k.midi) || track !== undefined;
              const label = OFFSET_LABEL[k.midi - base];
              return (
                <button
                  key={k.midi}
                  type="button"
                  tabIndex={-1}
                  aria-label={noteName(k.midi)}
                  className={`pk ${k.black ? "black" : "white"}${down ? " down" : ""}${held.has(k.midi) ? " lit me" : track !== undefined ? ` lit t${track % TRACK_COLORS}` : ""}`}
                  style={k.black ? { left: `${((k.x - 0.3) / WHITE_COUNT) * 100}%`, width: `${(0.6 / WHITE_COUNT) * 100}%` } : undefined}
                  onPointerDown={(e) => keyDown(e, k.midi)}
                  onPointerEnter={(e) => keyEnter(e, k.midi)}
                >
                  {label && <span className="pk-kbd">{label}</span>}
                  {k.midi % 12 === 0 && <span className="pk-name">{noteName(k.midi)}</span>}
                </button>
              );
            })}
          </div>
        </div>

        <div className="drum-pads" role="group" aria-label={tr(DRUM_KIT.label)}>
          <span className="tiny muted">{DRUM_KIT.icon}</span>
          {DRUMS.map((d) => (
            <button key={d.id} type="button" className={`drum-pad${pads.has(d.id) || lit.drums.has(d.id) ? " down" : ""}`} onPointerDown={() => padDown(d.id)}>
              {tr(d.label)}
            </button>
          ))}
        </div>

        {current && timed && (
          <div className="piano-now">
            <div className="row between">
              <div className="piano-now-title">
                <strong>{current.title}</strong>
                <span className="tiny muted"> · {meta(current)}</span>
              </div>
            </div>
            <div className="row">
              <button className="primary piano-play" onClick={() => toggle(current)} aria-label={tr(playing ? L.pause : L.play)}>{playing ? "⏸" : "▶"}</button>
              <button className="ghost" onClick={stop} aria-label={tr(L.stop)}>⏹</button>
              <input type="range" min={0} max={timed.duration} step={0.05} value={Math.min(pos, timed.duration)} onChange={(e) => seek(Number(e.target.value))} aria-label={tr(L.position)} />
              <span className="tiny muted piano-time">{formatTime(pos)} / {formatTime(timed.duration)}</span>
            </div>
            <ul className="mixer">
              {current.tracks.map((t, i) => {
                const off = muted.has(i);
                return (
                  <li key={i} className={`t${i % TRACK_COLORS}${off ? " off" : ""}`}>
                    <i className="mixer-dot" />
                    <span className="mixer-name small">{t.name}</span>
                    {t.instrument === "drums" ? (
                      <span className="small muted">{DRUM_KIT.icon} {tr(DRUM_KIT.label)}</span>
                    ) : (
                      <select value={t.instrument} aria-label={tr(L.instrumentOf).replace("{name}", t.name)} onChange={(e) => setTrackInstrument(i, e.target.value as InstrumentId)}>
                        {INSTRUMENTS.map((x) => <option key={x.id} value={x.id}>{x.icon} {tr(x.label)}</option>)}
                      </select>
                    )}
                    <button
                      className="ghost mixer-mute" aria-pressed={off} aria-label={tr(off ? L.unmute : L.mute).replace("{name}", t.name)}
                      onClick={() => setMuted((m) => {
                        const next = new Set(m);
                        if (!next.delete(i)) next.add(i);
                        return next;
                      })}
                    >
                      {off ? "🔇" : "🔊"}
                    </button>
                  </li>
                );
              })}
            </ul>
            <p className="tiny muted">{tr(L.mixHint)}</p>
          </div>
        )}
      </section>

      <div className="piano-cols">
        <section className="card">
          <h3>✨ {tr(L.composeTitle)}</h3>
          <p className="muted small">{tr(L.composeIntro)}</p>
          <div className="field">
            <label htmlFor="piano-prompt">{tr(L.describe)}</label>
            <textarea id="piano-prompt" rows={3} maxLength={600} value={prompt} placeholder={tr(L.placeholder)} onChange={(e) => setPrompt(e.target.value)} disabled={compose.busy} />
            <div className="chips">
              {SUGGESTIONS.map((s) => (
                <button key={s.en} className={`chip${prompt === tr(s) ? " on" : ""}`} onClick={() => setPrompt(tr(s))} disabled={compose.busy}>{tr(s)}</button>
              ))}
            </div>
          </div>
          <div className="field">
            <label>{tr(L.ensemble)}</label>
            <div className="chips" role="group" aria-label={tr(L.ensemble)}>
              {[...INSTRUMENTS, { id: "drums" as const, ...DRUM_KIT }].map((i) => (
                <button key={i.id} className={`chip${ensemble.includes(i.id) ? " on" : ""}`} aria-pressed={ensemble.includes(i.id)} onClick={() => toggleEnsemble(i.id)} disabled={compose.busy}>
                  {i.icon} {tr(i.label)}
                </button>
              ))}
            </div>
            <small>{tr(L.ensembleHint)}</small>
          </div>
          <div className="row wrap">
            <label htmlFor="piano-length" className="small">{tr(L.length)}</label>
            <select id="piano-length" className="piano-length" value={seconds} onChange={(e) => setSeconds(Number(e.target.value))} disabled={compose.busy}>
              {LENGTHS.map((s) => <option key={s} value={s}>{lengthLabel(s, lang === "vi")}</option>)}
            </select>
            {compose.busy ? (
              <button className="ghost" onClick={composer.stop}>{tr(L.cancel)}</button>
            ) : (
              <button className="primary" onClick={startComposing}>{tr(draft ? L.composeAgain : L.compose)}</button>
            )}
          </div>
          {compose.busy && (
            <p className="muted small piano-status" role="status">
              <span className="live-dot" /> {tr(L.composing)}{compose.bars > 0 && ` ${tr(L.barsSoFar).replace("{n}", String(compose.bars))}`}
            </p>
          )}
          {composeError && !compose.busy && <p className="piano-error small" role="alert">⚠️ {composeError}</p>}

          {draft && !compose.busy && (
            <div className="piano-draft">
              <p className="eyebrow">{tr(draftSaved ? L.saved : L.draft)}</p>
              <h4>{draft.title}</h4>
              <p className="tiny muted">{band(draft)} · {meta(draft)}</p>
              {draft.about && <p className="small">{draft.about}</p>}
              <div className="row wrap">
                <button className="primary" onClick={() => toggle(draft)}>{isPlaying(draft) ? `⏸ ${tr(L.pause)}` : `▶ ${tr(L.play)}`}</button>
                <button className="ghost" onClick={saveDraft} disabled={draftSaved}>{tr(draftSaved ? L.saved : L.save)}</button>
                <button className="ghost" onClick={() => downloadSong(draft)}>{tr(L.download)}</button>
                {!draftSaved && (
                  <button
                    className="link"
                    onClick={() => {
                      if (current?.id === draft.id) setCurrent(null);
                      composer.setDraft(null);
                    }}
                  >
                    {tr(L.discard)}
                  </button>
                )}
              </div>
            </div>
          )}
        </section>

        <section className="card">
          <div className="row between">
            <h3>🎼 {tr(L.libraryTitle)}</h3>
            <label className="ghost piano-import">
              {tr(L.importJson)}
              <input
                type="file" accept="application/json,.json" hidden
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void importSong(f);
                  e.target.value = "";
                }}
              />
            </label>
          </div>
          {library.length === 0 ? (
            <p className="muted small">{tr(L.empty)}</p>
          ) : (
            <ul className="piano-list">
              {library.map((song) => (
                <li key={song.id} className={current?.id === song.id ? "on" : ""}>
                  <button className="primary piano-play" onClick={() => toggle(song)} aria-label={tr(isPlaying(song) ? L.pause : L.play)}>{isPlaying(song) ? "⏸" : "▶"}</button>
                  <div className="piano-list-text">
                    <strong>{song.title}</strong>
                    <span className="tiny muted">{band(song)} · {meta(song)}</span>
                    {song.prompt && <span className="tiny muted piano-prompt">“{song.prompt}”</span>}
                  </div>
                  <button className="link" onClick={() => downloadSong(song)}>JSON</button>
                  <button className="link danger-link" onClick={() => removeSong(song)}>{tr(L.remove)}</button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
