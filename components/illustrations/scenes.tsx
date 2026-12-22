import "./illustrations.css";
import "./scenes.css";
import type { CSSProperties, ReactNode } from "react";

// Small lab scenes for the quiet moments. All share one hand: 5px outlines, clear glass, a white shine.
// Blue, orange, green and red keep their meaning (new, learning, review, wrong) inside them.

function Scene({ name, children }: { name: string; children: ReactNode }) {
  return (
    <svg className={`art ${name}`} viewBox="0 0 200 150" aria-hidden="true">
      {children}
    </svg>
  );
}

const star = (x: number, y: number, size: number, i: number) => (
  <path key={i} className="art-star" transform={`translate(${x} ${y}) scale(${size})`} d="M0-10Q1.5-1.5 10 0 1.5 1.5 0 10-1.5 1.5-10 0-1.5-1.5 0-10z" style={{ "--i": i } as CSSProperties} />
);

/** A deck with no cards: a rack of empty tubes, one slot waiting. */
export function Rack() {
  return (
    <Scene name="rack">
      <circle className="rack-glow" cx="100" cy="66" r="44" />
      {[56, 144].map((x) => (
        <g key={x}>
          <path className="art-glass" d={`M${x - 14} 26v80a14 14 0 0 0 28 0V26z`} />
          <path className="art-edge" d={`M${x - 14} 26v80a14 14 0 0 0 28 0V26M${x - 20} 26h40`} />
          <path className="art-shine" d={`M${x - 6} 38v20`} />
        </g>
      ))}
      <path className="rack-slot" d="M86 26v80a14 14 0 0 0 28 0V26z" />
      <path className="rack-plus" d="M100 40v18M91 49h18" />
      <path className="art-solid" d="M24 72h152a5 5 0 0 1 0 10H24a5 5 0 0 1 0-10zM20 128h160a6 6 0 0 1 0 12H20a6 6 0 0 1 0-12z" />
      <path className="art-edge" d="M30 80v50M170 80v50" />
    </Scene>
  );
}

/** Nothing due: the flask rests on its stand under the moon. */
export function Resting() {
  return (
    <Scene name="resting">
      <path className="art-moon" d="M185 40a21 21 0 1 1-19-30 17 17 0 0 0 19 30z" />
      {star(40, 34, 0.7, 0)}
      {star(24, 70, 0.45, 1)}
      {star(176, 76, 0.5, 2)}
      <path className="art-glass" d="M84 44v24l-28 42q-6 12 8 12h64q14 0 8-12l-28-42V44z" />
      <path data-tone="review" d="M66 95h60l10 15q6 12-8 12H64q-14 0-8-12z" />
      <path className="art-shine" d="M92 54v16l-10 15" />
      <path className="art-edge" d="M84 44v24l-28 42q-6 12 8 12h64q14 0 8-12l-28-42V44M78 44h36" />
      <path className="art-edge" d="M40 125h112M56 126l-8 18M136 126l8 18" />
      <path className="resting-z" d="M108 30h8l-8 9h8" />
      <path className="resting-z" d="M119 10h10l-10 11h10" />
    </Scene>
  );
}

/** No misses: a spotless tube. */
export function Spotless() {
  return (
    <Scene name="spotless">
      <g transform="rotate(12 100 75)">
        <path className="art-glass" d="M79 22v88a21 21 0 0 0 42 0V22z" />
        <path className="art-shine" d="M90 36v52" />
        <path className="art-edge" d="M79 22v88a21 21 0 0 0 42 0V22M71 22h58" />
      </g>
      <g className="spotless-seal">
        <circle data-tone="review" cx="124" cy="106" r="21" />
        <path className="spotless-tick" d="M114 107l7 7 13-14" />
      </g>
      {star(46, 44, 1.1, 0)}
      {star(158, 46, 0.8, 1)}
      {star(58, 104, 0.6, 2)}
    </Scene>
  );
}

/** A deck from someone else: a sample envelope in the deck's colour, opening. */
export function Envelope({ color }: { color: string }) {
  const card = (x: number, r: number, tone: string) => (
    <g transform={`translate(${x} 58) rotate(${r})`}>
      <g className="envelope-card">
        <rect className="art-paper" x="-24" y="-32" width="48" height="66" rx="8" />
        <path data-tone={tone} d="M-24-18v-6a8 8 0 0 1 8-8h32a8 8 0 0 1 8 8v6z" />
        <path className="envelope-lines" d="M-14-5h28M-14 5h18" />
      </g>
    </g>
  );
  return (
    <Scene name="envelope">
      <g style={{ color }}>
        <path className="envelope-inside" d="M36 72h128v60a10 10 0 0 1-10 10H46a10 10 0 0 1-10-10z" />
        <path className="envelope-flap" d="M36 73L92 26q8-6 16 0l56 47z" />
        {card(82, -9, "review")}
        {card(118, 9, "new")}
        <path className="envelope-front" d="M36 72l56 36q8 5 16 0l56-36v60a10 10 0 0 1-10 10H46a10 10 0 0 1-10-10z" />
      </g>
    </Scene>
  );
}

/** A deck being read: a pipette fills a tube, drop by drop, for as long as it takes. */
export function Pipette() {
  return (
    <Scene name="pipette">
      <rect className="art-solid" x="89" y="2" width="22" height="30" rx="11" />
      <path className="art-glass" d="M93 36v22l5 14h4l5-14V36z" />
      <path data-tone="new" d="M93 44h14v14l-5 14h-4l-5-14z" />
      <path className="art-edge" d="M93 36v22l5 14h4l5-14V36M86 35h28" />
      <path className="art-glass" d="M80 92v32a20 20 0 0 0 40 0V92z" />
      <path data-tone="new" d="M80 118h40v6a20 20 0 0 1-40 0z" />
      <ellipse className="pipette-ripple" cx="100" cy="118" rx="15" ry="3" />
      <path className="pipette-drop" data-tone="new" d="M100 76q6 8 6 12a6 6 0 0 1-12 0q0-4 6-12z" />
      <path className="art-shine" d="M89 102v18" />
      <path className="art-edge" d="M80 92v32a20 20 0 0 0 40 0V92M73 92h54" />
    </Scene>
  );
}

/** A quiet moment on a label: the scene and its line of text. */
export function Quiet({ art, children }: { art: ReactNode; children: ReactNode }) {
  return (
    <div className="quiet">
      {art}
      <p className="deck-status">{children}</p>
    </div>
  );
}

type Parts = Record<"known" | "reviewing" | "learning" | "fresh", number>;

/** A deck's progress as a test tube: known well settles at the bottom, then reviewing, then learning; the rest is still empty. */
export function Tube({ parts }: { parts: Parts }) {
  return (
    <div className="tube" aria-hidden="true">
      <div className="tube-glass">{(["known", "reviewing", "learning", "fresh"] as const).map((part) => parts[part] > 0 && <i key={part} data-part={part} style={{ flexGrow: parts[part] }} />)}</div>
    </div>
  );
}
