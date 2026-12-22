/** The mark: a small label card with a flash on it, one more sheet behind. No tile around it. Same drawing as public/logo.svg. */
export function Mark({ className }: { className?: string }) {
  return (
    <svg className={className ? `mark ${className}` : "mark"} viewBox="0 0 48 48" aria-hidden="true">
      <rect className="mark-back" x="11" y="6" width="32" height="36" rx="7" transform="rotate(10 27 24)" />
      <g className="mark-front">
        <rect className="mark-card" x="3" y="8" width="32" height="36" rx="7" />
        <path className="mark-band" d="M3 18v-3a7 7 0 0 1 7-7h18a7 7 0 0 1 7 7v3z" />
        <path className="mark-bolt" d="M21.05 22.6 13.67 32.03h4.92l-1.64 7.37 7.38-9.43h-4.92z" />
      </g>
    </svg>
  );
}

/** The name, set lowercase, with its x in the "new card" blue. */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={className ? `wordmark ${className}` : "wordmark"}>
      flashcard<b>x</b>
    </span>
  );
}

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
