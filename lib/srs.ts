// Spaced repetition, a small SM-2 variant with Anki's four ratings.
export type Rating = "again" | "hard" | "good" | "easy";
export const RATINGS: Rating[] = ["again", "hard", "good", "easy"];

// ivl is in days; 0 means the card is still being learned (due again within minutes).
export type CardState = { ivl: number; ease: number; due: number; reps: number; lapses: number };
export type Progress = Record<string, CardState>;

const MIN = 60_000;
const DAY = 86_400_000;

export function startOfDay(t: number) {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

export function nextState(prev: CardState | undefined, rating: Rating, now: number): CardState {
  const s = prev ?? { ivl: 0, ease: 2.5, due: now, reps: 0, lapses: 0 };
  const reps = s.reps + 1;
  // Day intervals count from midnight, so a card rated at 11pm is due the next morning, not 11pm.
  const days = (ivl: number, ease = s.ease, lapses = s.lapses): CardState => ({ ivl, ease, due: startOfDay(now) + ivl * DAY, reps, lapses });
  const mins = (m: number, ease = s.ease, lapses = s.lapses): CardState => ({ ivl: 0, ease, due: now + m * MIN, reps, lapses });

  if (s.ivl === 0) {
    if (rating === "again") return mins(1);
    if (rating === "hard") return mins(6);
    return days(rating === "good" ? 1 : 4);
  }
  if (rating === "again") return mins(10, Math.max(1.3, s.ease - 0.2), s.lapses + 1);
  if (rating === "hard") return days(Math.max(s.ivl + 1, Math.round(s.ivl * 1.2)), Math.max(1.3, s.ease - 0.15));
  if (rating === "good") return days(Math.max(s.ivl + 1, Math.round(s.ivl * s.ease)));
  return days(Math.max(s.ivl + 1, Math.round(s.ivl * s.ease * 1.3)), s.ease + 0.15);
}

/** How long until the card comes back, as shown on a rating button. */
export function intervalLabel(prev: CardState | undefined, rating: Rating, now: number): string {
  const n = nextState(prev, rating, now);
  if (n.ivl === 0) return `${Math.round((n.due - now) / MIN)} min`;
  if (n.ivl < 30) return n.ivl === 1 ? "1 day" : `${n.ivl} days`;
  if (n.ivl < 365) return `${(n.ivl / 30).toFixed(1)} mo`;
  return `${(n.ivl / 365).toFixed(1)} yr`;
}

export type Counts = { fresh: number; learning: number; due: number };

/**
 * What to show next: learning cards that are ready, then reviews that are due, then new cards
 * (up to newLeft). If only not-yet-ready learning cards remain, show the soonest one early.
 */
export function pickNext(ids: string[], progress: Progress, now: number, newLeft: number): { id: string | null; counts: Counts } {
  const endOfToday = startOfDay(now) + DAY;
  const learning = ids.filter((id) => progress[id]?.ivl === 0).sort((a, b) => progress[a].due - progress[b].due);
  const due = ids.filter((id) => progress[id]?.ivl > 0 && progress[id].due < endOfToday).sort((a, b) => progress[a].due - progress[b].due);
  const fresh = ids.filter((id) => !progress[id]).slice(0, Math.max(0, newLeft));
  const counts = { fresh: fresh.length, learning: learning.length, due: due.length };
  const ready = learning.find((id) => progress[id].due <= now);
  return { id: ready ?? due[0] ?? fresh[0] ?? learning[0] ?? null, counts };
}
