/** What letting go of a swiped card does. dx in px, v in px/ms (rightwards positive), width of the card in px. */
export function swipeOutcome(dx: number, v: number, width: number): "good" | "again" | null {
  const side = Math.sign(dx);
  const speed = v * side;
  // Flicking back the other way takes the swipe back, however far the card had come.
  if (speed < -0.5) return null;
  const far = Math.abs(dx) >= Math.min(120, width * 0.3);
  const flick = speed > 0.5 && Math.abs(dx) >= 30;
  return far || flick ? (side > 0 ? "good" : "again") : null;
}
