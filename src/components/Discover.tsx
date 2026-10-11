import { useEffect, useMemo, useState } from "react";
import { useT, type Bi, type Lang } from "../lib/i18n";
import { guide, useGuide } from "../lib/guideStore";
import {
  SEEDS,
  aimOf,
  byDomain,
  describeDiscovery,
  domainById,
  dueStars,
  lightStar,
  offBy,
  reviewStar,
  seedById,
  seedForDay,
  setCarried,
  setNote,
  starOf,
  streak,
  type DiscoveryState,
  type DomainId,
  type Seed,
} from "../lib/discovery";
import type { Reading } from "../lib/types";
import ChatThread from "./ChatThread";
import SkyMap from "./SkyMap";

const L = {
  title: { en: "One new thing today", vi: "Hôm nay học một điều mới" },
  intro: {
    en: "Guess first, then find out. A wrong guess you cared about is remembered far longer than a right answer you were handed.",
    vi: "Đoán trước, rồi mới biết. Một lần đoán sai mà mình thật sự quan tâm sẽ nhớ lâu hơn nhiều so với một đáp án được đưa tận tay.",
  },
  guessIt: { en: "Lock in my guess", vi: "Chốt câu trả lời" },
  tellMe: { en: "I have no idea — just tell me", vi: "Chịu — nói cho mình biết" },
  youGuessed: { en: "You said", vi: "Bạn đoán" },
  truth: { en: "It is", vi: "Thật ra là" },
  tooLow: { en: "× too low", vi: " lần thấp hơn thực tế" },
  tooHigh: { en: "× too high", vi: " lần cao hơn thực tế" },
  spotOn: { en: "Spot on.", vi: "Trúng phóc." },
  closeOne: { en: "Close.", vi: "Sát rồi." },
  source: { en: "Source", vi: "Nguồn" },
  carry: { en: "Carry it into the day", vi: "Mang theo vào ngày hôm nay" },
  carried: { en: "Done", vi: "Đã làm" },
  anchor: { en: "What does this touch in your life?", vi: "Điều này chạm tới điều gì trong đời bạn?" },
  anchorHint: {
    en: "One or two lines. This is what turns a fact into something of yours.",
    vi: "Một hai dòng thôi. Đây là thứ biến một thông tin thành của riêng bạn.",
  },
  save: { en: "Save", vi: "Lưu" },
  saved: { en: "Saved", vi: "Đã lưu" },
  deeper: { en: "Ask the guide about this", vi: "Hỏi người dẫn đường về điều này" },
  thinking: { en: "Thinking…", vi: "Đang nghĩ…" },
  stop: { en: "Stop", vi: "Dừng" },
  sky: { en: "Your sky", vi: "Bầu trời của bạn" },
  skyIntro: {
    en: "One star for each thing you have learned, grouped by field. Stars dim if you never come back to them.",
    vi: "Mỗi điều đã học là một ngôi sao, nhóm theo lĩnh vực. Sao sẽ mờ dần nếu bạn không quay lại với nó.",
  },
  starsLit: { en: "stars lit", vi: "ngôi sao đã thắp" },
  fields: { en: "fields", vi: "lĩnh vực" },
  streak: { en: "day streak", vi: "ngày liên tiếp" },
  tapStar: { en: "Tap a star to read it again.", vi: "Chạm vào một ngôi sao để đọc lại." },
  review: { en: "Relight a dimming star", vi: "Thắp lại ngôi sao đang mờ" },
  reviewIntro: {
    en: "You met this one before. Answer again from memory — it is the coming back that makes it stay.",
    vi: "Bạn từng gặp điều này rồi. Hãy trả lời lại bằng trí nhớ — chính việc quay lại mới làm nó ở lại.",
  },
  reviewCount: { en: "waiting", vi: "đang chờ" },
  relit: { en: "Relit.", vi: "Đã sáng lại." },
  dimmed: { en: "It slipped. It will come back tomorrow.", vi: "Chưa nhớ. Mai nó sẽ quay lại." },
  next: { en: "Next", vi: "Tiếp" },
  done: { en: "All the stars are bright today.", vi: "Hôm nay mọi ngôi sao đều đang sáng." },
  allSeeds: {
    en: "You have met every seed in the catalog. The sky is full — keep it lit by reviewing.",
    vi: "Bạn đã gặp hết mọi hạt giống trong bộ sưu tập. Bầu trời đã đầy — hãy giữ nó sáng bằng việc ôn lại.",
  },
  level: { en: "Level", vi: "Tầng" },
  metOn: { en: "Lit on", vi: "Thắp ngày" },
} satisfies Record<string, Bi>;

const SCALE: { at: number; label: Bi }[] = [
  { at: 1e18, label: { en: "quintillion", vi: "tỷ tỷ" } },
  { at: 1e15, label: { en: "quadrillion", vi: "triệu tỷ" } },
  { at: 1e12, label: { en: "trillion", vi: "nghìn tỷ" } },
  { at: 1e9, label: { en: "billion", vi: "tỷ" } },
  { at: 1e6, label: { en: "million", vi: "triệu" } },
];

/** Numbers here span from 0.04 to 10²⁰, so they are read out in words rather than digits. */
function fmtNum(n: number, lang: Lang): string {
  const tidy = (x: number) => Number(x.toPrecision(3)).toLocaleString(lang === "vi" ? "vi-VN" : "en-US");
  const big = SCALE.find((s) => n >= s.at);
  if (big) return `${tidy(n / big.at)} ${big.label[lang]}`;
  if (n < 1) return Number(n.toPrecision(2)).toLocaleString(lang === "vi" ? "vi-VN" : "en-US");
  return tidy(n);
}

/** "80%" rather than "80 %"; everything else reads better with the space. */
const sep = (unit: string) => (unit.startsWith("%") ? "" : " ");

/** The guess itself: a slider on a log scale, or one answer out of three. */
function GuessInput({ seed, onAnswer, label }: { seed: Seed; onAnswer: (guess: number | null) => void; label: string }) {
  const { tr, lang } = useT();
  const q = seed.guess;
  const [t, setT] = useState(0.5);

  // A fresh slider for each question, so the previous answer never anchors the next.
  useEffect(() => setT(0.5), [seed.id]);

  if (q.kind === "choice") {
    return (
      <div className="disc-choices">
        {q.options.map((o, i) => (
          <button key={i} className="ghost disc-choice" onClick={() => onAnswer(i)}>
            {tr(o)}
          </button>
        ))}
      </div>
    );
  }

  const lo = Math.log10(q.min);
  const hi = Math.log10(q.max);
  const value = 10 ** (lo + t * (hi - lo));
  return (
    <div className="disc-slider">
      <output className="disc-value">
        {fmtNum(value, lang)}
        {sep(tr(q.unit))}
        <span className="muted">{tr(q.unit)}</span>
      </output>
      <input
        type="range"
        min={0}
        max={1000}
        value={Math.round(t * 1000)}
        onChange={(e) => setT(Number(e.target.value) / 1000)}
        aria-label={tr(seed.ask)}
      />
      <div className="disc-scale tiny muted">
        <span>{fmtNum(q.min, lang)}</span>
        <span>{fmtNum(q.max, lang)}</span>
      </div>
      <button className="primary" onClick={() => onAnswer(value)}>
        {label}
      </button>
    </div>
  );
}

/** Where the guess landed against the truth, on the same log scale the slider used. */
function Mark({ seed, guess }: { seed: Seed; guess: number }) {
  const { tr, lang } = useT();
  const q = seed.guess;
  if (q.kind !== "number") return null;
  const lo = Math.log10(q.min);
  const hi = Math.log10(q.max);
  const at = (v: number) => `${((Math.log10(Math.min(Math.max(v, q.min), q.max)) - lo) / (hi - lo)) * 100}%`;
  const off = offBy(seed, guess);
  return (
    <div className="disc-mark">
      <div className="disc-track">
        <span className="disc-pin you" style={{ left: at(guess) }} title={tr(L.youGuessed)} />
        <span className="disc-pin truth" style={{ left: at(q.answer) }} title={tr(L.truth)} />
      </div>
      <p className="tiny muted">
        {tr(L.youGuessed)} <strong>{fmtNum(guess, lang)}</strong> · {tr(L.truth)} <strong>{fmtNum(q.answer, lang)}</strong>
        {sep(tr(q.unit))}
        {tr(q.unit)}
        {off && off.ratio > 1.3 && ` · ${Number(off.ratio.toPrecision(2))}${tr(off.low ? L.tooLow : L.tooHigh)}`}
      </p>
    </div>
  );
}

interface Props {
  state: DiscoveryState;
  onChange: (s: DiscoveryState) => void;
  today: string;
  /** Fields that fit what today is actually like (a full moon, a heatwave, a storm). */
  prefer: DomainId[];
  reading?: Reading;
  contextFor: () => string;
}

export default function Discover({ state, onChange, today, prefer, reading, contextFor }: Props) {
  const { tr, lang } = useT();
  const session = useGuide("discovery");
  const seed = useMemo(() => seedForDay(state, today, prefer), [state, today, prefer]);
  const star = seed ? starOf(state, seed.id) : undefined;
  const [note, setNoteText] = useState(star?.note ?? "");
  const [selected, setSelected] = useState<string | null>(null);
  const [review, setReview] = useState<{ seedId: string; ok: boolean } | null>(null);

  useEffect(() => {
    if (seed) guide.ensure("discovery", seed.id, today, reading);
  }, [seed?.id, today]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => setNoteText(star?.note ?? ""), [star?.seedId]); // eslint-disable-line react-hooks/exhaustive-deps

  const busy = session?.pending != null;
  const asked = (session?.messages.length ?? 0) > 0;
  const due = useMemo(() => dueStars(state, today), [state, today]);
  const fields = byDomain(state).filter((d) => d.lit > 0).length;

  const answer = (guess: number | null) => {
    if (!seed) return;
    onChange(lightStar(state, seed, today, guess));
    setSelected(null);
  };

  const deeper = () => {
    if (!seed || busy) return;
    const content =
      `I just learned this: ${seed.reveal.en} (${seed.ask.en})\n\n` +
      "Help me hold on to it. Stay inside the fact and source given in the context — don't add numbers of your own. " +
      "Tell me why it is true in a way I could explain to someone else, connect it to something in my own day or work, " +
      "and end with one question I could actually go and test or notice.";
    void guide.send("discovery", [{ role: "user", content }], { lang, context: context() });
  };

  const context = () => [contextFor(), seed ? describeDiscovery(seed, star, lang) : ""].filter(Boolean).join("\n\n");

  const grade = (s: Seed, guess: number | null) => {
    const aim = aimOf(s, guess);
    const ok = aim === "bullseye" || aim === "close";
    onChange(reviewStar(state, s.id, today, ok));
    setReview({ seedId: s.id, ok });
  };

  const reviewSeed = review ? seedById(review.seedId) : due.length ? seedById(due[0].seedId) : undefined;
  const openStar = selected ? seedById(selected) : undefined;

  return (
    <div className="stack discover">
      <section className="card">
        <h2>🔭 {tr(L.title)}</h2>
        <p className="small muted">{tr(L.intro)}</p>

        {!seed ? (
          <p className="small">{tr(L.allSeeds)}</p>
        ) : (
          <div className="disc-today">
            <p className="eyebrow">
              {domainById(seed.domain).icon} {tr(domainById(seed.domain).name)} · {tr(L.level)} {seed.level}
            </p>
            <h3 className="disc-ask">{tr(seed.ask)}</h3>

            {!star ? (
              <>
                <GuessInput seed={seed} onAnswer={answer} label={tr(L.guessIt)} />
                <button className="ghost tiny disc-skip" onClick={() => answer(null)}>
                  {tr(L.tellMe)}
                </button>
              </>
            ) : (
              <>
                <p className="disc-reveal">{tr(seed.reveal)}</p>
                {star.guess !== null && seed.guess.kind === "number" && <Mark seed={seed} guess={star.guess} />}
                {star.aim === "bullseye" && <p className="small good-text">✦ {tr(L.spotOn)}</p>}
                {star.aim === "close" && <p className="small good-text">{tr(L.closeOne)}</p>}
                <p className="disc-fact">{tr(seed.fact)}</p>
                <p className="tiny muted">
                  {tr(L.source)}: {seed.source}
                </p>

                <div className="disc-carry">
                  <span className="eyebrow">🧭 {tr(L.carry)}</span>
                  <p className="small">{tr(seed.carry)}</p>
                  <button
                    className={`ghost tiny${star.carried ? " on" : ""}`}
                    onClick={() => onChange(setCarried(state, seed.id, !star.carried))}
                  >
                    ✓ {tr(L.carried)}
                  </button>
                </div>

                <label className="disc-anchor">
                  <span className="eyebrow">⚓ {tr(L.anchor)}</span>
                  <textarea
                    rows={2}
                    value={note}
                    placeholder={tr(L.anchorHint)}
                    onChange={(e) => setNoteText(e.target.value)}
                    onBlur={() => note !== (star.note ?? "") && onChange(setNote(state, seed.id, note))}
                  />
                </label>
                <div className="disc-acts">
                  <button
                    className="ghost small"
                    disabled={note.trim() === (star.note ?? "")}
                    onClick={() => onChange(setNote(state, seed.id, note))}
                  >
                    {note.trim() === (star.note ?? "") && star.note ? tr(L.saved) : tr(L.save)}
                  </button>
                  {!asked && (
                    <button className="primary" onClick={deeper} disabled={busy}>
                      ✦ {tr(L.deeper)}
                    </button>
                  )}
                  {busy && (
                    <button className="ghost small" onClick={() => guide.stop("discovery")}>
                      ■ {tr(L.stop)}
                    </button>
                  )}
                </div>
              </>
            )}
          </div>
        )}
      </section>

      {star && asked && (
        <section className="card">
          <ChatThread kind="discovery" reading={reading} contextFor={context} />
        </section>
      )}

      {reviewSeed && (
        <section className="card disc-review">
          <h3>
            ↻ {tr(L.review)}{" "}
            {due.length > 1 && (
              <span className="pill">
                {due.length} {tr(L.reviewCount)}
              </span>
            )}
          </h3>
          {!review ? (
            <>
              <p className="small muted">{tr(L.reviewIntro)}</p>
              <p className="eyebrow">
                {domainById(reviewSeed.domain).icon} {tr(domainById(reviewSeed.domain).name)}
              </p>
              <h4 className="disc-ask">{tr(reviewSeed.ask)}</h4>
              <GuessInput seed={reviewSeed} onAnswer={(g) => grade(reviewSeed, g)} label={tr(L.guessIt)} />
            </>
          ) : (
            <>
              <p className={review.ok ? "good-text" : "small muted"}>{review.ok ? `✦ ${tr(L.relit)}` : tr(L.dimmed)}</p>
              <p className="disc-reveal">{tr(reviewSeed.reveal)}</p>
              <p className="small">{tr(reviewSeed.fact)}</p>
              <button className="ghost small" onClick={() => setReview(null)}>
                {tr(L.next)} →
              </button>
            </>
          )}
        </section>
      )}

      {!reviewSeed && state.stars.length > 0 && <p className="tiny muted center">{tr(L.done)}</p>}

      <section className="card">
        <h3>✧ {tr(L.sky)}</h3>
        <p className="small muted">{tr(L.skyIntro)}</p>
        <div className="disc-stats">
          <span className="pill gold">
            {state.stars.length}/{SEEDS.length} {tr(L.starsLit)}
          </span>
          <span className="pill">
            {fields} {tr(L.fields)}
          </span>
          <span className="pill">
            {streak(state, today)} {tr(L.streak)}
          </span>
        </div>
        <SkyMap state={state} today={today} selected={selected} onSelect={setSelected} fresh={star?.seedId} />
        {openStar ? (
          <div className="disc-open">
            <p className="eyebrow">
              {domainById(openStar.domain).icon} {tr(domainById(openStar.domain).name)} · {tr(L.metOn)}{" "}
              {starOf(state, openStar.id)?.date}
            </p>
            <h4>{tr(openStar.ask)}</h4>
            <p className="disc-reveal">{tr(openStar.reveal)}</p>
            <p className="small">{tr(openStar.fact)}</p>
            <p className="tiny muted">
              {tr(L.source)}: {openStar.source}
            </p>
            {starOf(state, openStar.id)?.note && <p className="small disc-note">⚓ {starOf(state, openStar.id)!.note}</p>}
          </div>
        ) : (
          <p className="tiny muted center">{tr(L.tapStar)}</p>
        )}
      </section>
    </div>
  );
}
