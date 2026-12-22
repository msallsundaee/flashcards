import "./finish.css";
import type { CSSProperties, ReactNode } from "react";

export type Layer = { name: string; tone: "new" | "review" | "learning" | "wrong"; n: number };

const FLOOR = 332;
const DEPTH = 142;
// One wave every 60 units, wide enough to slide a whole wave without showing its end.
const wave = (y: number) => `M-60 ${y}q15-7 30 0t30 0${"t30 0".repeat(14)}V${FLOOR + 20}H-60z`;
// Drops thrown out with the cards: x, y, radius, colour.
const DROPS = [
  [36, 122, 5, "new"],
  [18, 58, 4, "review"],
  [104, 20, 5, "learning"],
  [214, 14, 4, "new"],
  [302, 66, 5, "wrong"],
  [284, 128, 4, "review"],
  [122, 134, 3.5, "wrong"],
  [200, 130, 4, "learning"],
] as const;

/** A flask holding the session: one layer per answer given, as deep as its share, and the count on its label. */
function Flask({ layers, total }: { layers: Layer[]; total: number }) {
  const card = (tone: string, x: number, y: number, r: number, front?: boolean) => (
    <g className="flask-card" style={{ "--x": `${160 - x}px`, "--y": `${168 - y}px`, "--r": `${r}deg` } as CSSProperties}>
      <g transform={`translate(${x} ${y}) rotate(${r})`}>
        <rect className="flask-paper" x="-30" y="-41" width="60" height="82" rx="10" />
        <path data-tone={tone} d="M-30-23v-8a10 10 0 0 1 10-10h40a10 10 0 0 1 10 10v8z" />
        {front ? (
          <path className="flask-tick" d="M-12 9l8 8L13-1" />
        ) : (
          <path className="flask-lines" d="M-18-6h36M-18 6h36M-18 18h20" />
        )}
      </g>
    </g>
  );
  // From the bottom up; each layer is drawn down to the floor, so the ones below cover its foot.
  const tops = layers.map((_, i) => FLOOR - (DEPTH * layers.slice(0, i + 1).reduce((sum, l) => sum + l.n, 0)) / Math.max(1, total));
  return (
    <svg className="flask" viewBox={total > 0 ? "0 0 320 350" : "0 140 320 210"} aria-hidden="true">
      <defs>
        <clipPath id="flask-inside">
          <path d="M139 160v52L77 306q-12 26 14 26h138q26 0 14-26l-62-94v-52z" />
        </clipPath>
      </defs>
      {total > 0 && (
        <>
          {card("learning", 78, 86, -20)}
          {card("review", 242, 86, 20)}
          {card("new", 160, 62, 0, true)}
          {DROPS.map(([x, y, r, tone], i) => (
            <circle key={i} className="flask-drop" data-tone={tone} cx={x} cy={y} r={r} style={{ "--x": `${160 - x}px`, "--y": `${168 - y}px`, animationDelay: `${900 + i * 35}ms` } as CSSProperties} />
          ))}
        </>
      )}
      <path className="flask-glass" d="M139 160v52L77 306q-12 26 14 26h138q26 0 14-26l-62-94v-52z" />
      <g clipPath="url(#flask-inside)">
        <g className="flask-liquid">
          {layers
            .map((l, i) => l.n > 0 && <path key={l.name} className="flask-layer" data-tone={l.tone} d={wave(tops[i])} style={{ animationDelay: `${i * -180}ms` }} />)
            .reverse()}
          {total > 0 && [98, 128, 192, 222].map((x, i) => <circle key={x} className="flask-bubble" cx={x} cy={318} r={3 + (i % 2) * 1.5} style={{ animationDelay: `${1100 + i * 260}ms` }} />)}
        </g>
      </g>
      <path className="flask-shine" d="M147 172v42l-24 37" />
      <path className="flask-edge" d="M139 160v52L77 306q-12 26 14 26h138q26 0 14-26l-62-94v-52M131 160h58" />
      <g className="flask-label">
        <rect className="flask-paper" x="117" y="258" width="86" height="58" rx="9" />
        <path className="flask-band" d="M117 270v-3a9 9 0 0 1 9-9h68a9 9 0 0 1 9 9v3z" />
        {total > 0 ? (
          <text x="160" y="304" fontSize={total > 999 ? 24 : 32}>
            {total}
          </text>
        ) : (
          <path className="flask-tick" d="M148 293l8 8 15-15" />
        )}
      </g>
    </svg>
  );
}

/** The end of a session: the flask, what happened in it, and where to go next. */
export function Finish({ title, text, layers, children }: { title: string; text: string; layers: Layer[]; children: ReactNode }) {
  const total = layers.reduce((sum, l) => sum + l.n, 0);
  return (
    <section className="finish">
      <Flask layers={layers} total={total} />
      <h2>{title}</h2>
      <p>{text}</p>
      {total > 0 && (
        <ul className="finish-key">
          {layers.map(
            (l) =>
              l.n > 0 && (
                <li key={l.name}>
                  <i data-tone={l.tone} aria-hidden="true" />
                  <b>{l.n}</b> {l.name}
                </li>
              ),
          )}
        </ul>
      )}
      <div className="finish-actions">{children}</div>
    </section>
  );
}
