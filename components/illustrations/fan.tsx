import "./fan.css";

/** The three kinds of card, fanned: due, learning, and a new one on top carrying the mark's flash. */
export function Fan() {
  const card = (state: string, r: number, front?: boolean) => (
    <g className="fan-card" style={{ "--r": `${r}deg`, "--y": front ? "-12px" : "0px" } as React.CSSProperties}>
      <rect className="fan-body" x="67" y="30" width="86" height="132" rx="13" />
      <path className="fan-band" data-state={state} d="M67 56V43a13 13 0 0 1 13-13h60a13 13 0 0 1 13 13v13z" />
      <path className="fan-rule" d="M79 146h62" />
      {front && <path className="fan-bolt" transform="translate(110 100) scale(2.6) translate(-19 -31)" d="M21.05 22.6 13.67 32.03h4.92l-1.64 7.37 7.38-9.43h-4.92z" />}
    </g>
  );
  return (
    <svg className="fan" viewBox="0 14 220 136" aria-hidden="true">
      {card("review", -17)}
      {card("learning", 17)}
      {card("new", 0, true)}
    </svg>
  );
}
