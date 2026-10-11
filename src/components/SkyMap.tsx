import { useMemo } from "react";
import { useT } from "../lib/i18n";
import {
  DOMAINS,
  SEEDS,
  dueStars,
  glow,
  seedById,
  starOf,
  starPoint,
  type DiscoveryState,
  type DomainId,
} from "../lib/discovery";

const W = 1000;
const H = 560;
const PAD_X = 56;
const PAD_Y = 36;
const px = (x: number) => PAD_X + x * (W - PAD_X * 2);
const py = (y: number) => PAD_Y + y * (H - PAD_Y * 2);

interface Props {
  state: DiscoveryState;
  today: string;
  /** The seed whose star is open, if any. */
  selected: string | null;
  onSelect: (seedId: string | null) => void;
  /** Lit today — it pulses until tomorrow. */
  fresh?: string;
}

/**
 * Everything you have learned, as a sky. One star per discovery, grouped by field into
 * constellations that only join up once you have more than one star in them. Unlit seeds are
 * drawn as faint ghosts, so you can see the shape of what you haven't met yet.
 */
export default function SkyMap({ state, today, selected, onSelect, fresh }: Props) {
  const { tr, lang } = useT();
  const due = useMemo(() => new Set(dueStars(state, today).map((s) => s.seedId)), [state, today]);

  const points = useMemo(
    () =>
      SEEDS.map((seed) => {
        const p = starPoint(seed.id, seed.domain, seed.level);
        const star = starOf(state, seed.id);
        return { seed, star, x: px(p.x), y: py(p.y), light: star ? glow(star, today) : 0 };
      }),
    [state, today],
  );

  // A constellation is drawn in the order its stars were lit: the line is the path you took.
  const lines = useMemo(() => {
    const out: { id: DomainId; d: string }[] = [];
    for (const d of DOMAINS) {
      const mine = points
        .filter((p) => p.seed.domain === d.id && p.star)
        .sort((a, b) => (a.star!.date < b.star!.date ? -1 : 1));
      if (mine.length < 2) continue;
      out.push({ id: d.id, d: mine.map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ") });
    }
    return out;
  }, [points]);

  return (
    <div className="sky-wrap">
      <svg className="sky" viewBox={`0 0 ${W} ${H}`} role="group" aria-label={lang === "vi" ? "Bầu trời tri thức" : "Your sky"}>
        <defs>
          <radialGradient id="sky-halo">
            <stop offset="0%" stopColor="var(--accent-2)" stopOpacity="0.75" />
            <stop offset="100%" stopColor="var(--accent-2)" stopOpacity="0" />
          </radialGradient>
        </defs>

        {lines.map((l) => (
          <path key={l.id} className="sky-line" d={l.d} />
        ))}

        {DOMAINS.map((d) => {
          const anyLit = points.some((p) => p.seed.domain === d.id && p.star);
          return (
            <text key={d.id} className={`sky-field${anyLit ? " on" : ""}`} x={px(d.x)} y={py(d.y) + 52} textAnchor="middle">
              {d.icon} {tr(d.name)}
            </text>
          );
        })}

        {points.map(({ seed, star, x, y, light }) => {
          if (!star) return <circle key={seed.id} className="sky-ghost" cx={x} cy={y} r={2} />;
          const r = 3 + light * 3.5;
          const isDue = due.has(seed.id);
          return (
            <g
              key={seed.id}
              className={`sky-star${selected === seed.id ? " sel" : ""}${isDue ? " due" : ""}${fresh === seed.id ? " fresh" : ""}`}
              onClick={() => onSelect(selected === seed.id ? null : seed.id)}
              tabIndex={0}
              role="button"
              aria-label={tr(seed.ask)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelect(selected === seed.id ? null : seed.id);
                }
              }}
            >
              <circle className="sky-halo" cx={x} cy={y} r={r * 4} fill="url(#sky-halo)" opacity={light * 0.5} />
              <circle className="sky-core" cx={x} cy={y} r={r} opacity={0.35 + light * 0.65} />
              {isDue && <circle className="sky-ring" cx={x} cy={y} r={r + 5} />}
              <text className="sky-label" x={x} y={y - r - 7} textAnchor="middle">
                {shorten(tr(seedById(seed.id)!.reveal))}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

const shorten = (s: string) => (s.length > 38 ? `${s.slice(0, 38)}…` : s);
