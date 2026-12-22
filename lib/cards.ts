// Pure helpers over cards: the user's own corrections, option shuffling, misses, and progress breakdown.
import type { Card, Option } from "./apkg";
import { startOfDay, type Progress } from "./srs.ts";

export type Quiz = NonNullable<Card["quiz"]>;
/** What the user changed on a card: a flag, a note, or a corrected answer (original option letters). */
export type Edit = { flag?: boolean; note?: string; answers?: string[] };
export type Edits = Record<string, Edit>;
export type Misses = Record<string, { n: number; last: number }>;

/** True when every word of the query is somewhere in the (lowercase) text, in any order. An empty query matches all. */
export const matches = (text: string, query: string) => query.trim().toLowerCase().split(/\s+/).every((word) => text.includes(word));

export const plain = (html: string) =>
  html
    .replace(/<img[^>]*>/g, " [image] ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();

// Options that point at other options by position ("1st & 3rd choices only", "All of the above", "C & D")
// stop making sense once the order changes.
const POSITIONAL =
  /\b(choices?|options?|above|below|all except|all of|none of|either|former|latter|\d(st|nd|rd|th))\b|^\s*(all|both|neither|none|any)\b|\b[a-j]\s*(&|and|or|nor|,|\/|\+|-|to)\s*[a-j]\b|^\s*(only\s+)?[a-j](\s+only)?\s*$/i;
export const isPositional = (options: Option[]) => options.some((o) => POSITIONAL.test(plain(o.html)));

/** The original option letters in the order they will be shown. */
export function optionOrder(quiz: Quiz, shuffle: boolean, rand: () => number = Math.random): string[] {
  const keys = quiz.options.map((o) => o.key);
  if (!shuffle || isPositional(quiz.options)) return keys;
  return keys
    .map((k) => ({ k, r: rand() }))
    .sort((a, b) => a.r - b.r)
    .map((x) => x.k);
}

/** The quiz as shown: the user's corrected answer applied, options in `order` and re-lettered a, b, c… */
export function present(quiz: Quiz, edit: Edit | undefined, order: string[]): Quiz {
  // A correction that no longer names any option (the deck changed) falls back to the deck's answer.
  const fixed = edit?.answers?.filter((a) => order.includes(a)) ?? [];
  const answers = fixed.length ? fixed : quiz.answers;
  // In the deck's own order the deck's own letters stay, so "Answer c" still matches the reviewer and its solutions.
  const shuffledOrder = order.some((k, i) => k !== quiz.options[i].key);
  const letter = (orig: string) => (shuffledOrder ? String.fromCharCode(97 + order.indexOf(orig)) : orig);
  return {
    ...quiz,
    options: order.map((orig) => ({ key: letter(orig), html: quiz.options.find((o) => o.key === orig)!.html })),
    answers: answers.filter((a) => order.includes(a)).map(letter).sort(),
  };
}

export const addMiss = (m: Misses, id: string, now: number): Misses => ({ ...m, [id]: { n: (m[id]?.n ?? 0) + 1, last: now } });
export const missedToday = (m: Misses, ids: string[], now: number) => ids.filter((id) => m[id] && m[id].last >= startOfDay(now));
export const mostMissed = (m: Misses, ids: string[], limit: number) =>
  ids
    .filter((id) => m[id])
    .sort((a, b) => m[b].n - m[a].n || m[b].last - m[a].last)
    .slice(0, limit);

/** A card counts as known well once its review interval reaches three weeks. */
export const KNOWN_DAYS = 21;
export function breakdown(ids: string[], progress: Progress) {
  const out = { fresh: 0, learning: 0, reviewing: 0, known: 0 };
  for (const id of ids) {
    const s = progress[id];
    if (!s) out.fresh++;
    else if (s.ivl === 0) out.learning++;
    else if (s.ivl < KNOWN_DAYS) out.reviewing++;
    else out.known++;
  }
  return out;
}

export function shuffled<T>(list: T[], rand: () => number = Math.random): T[] {
  return list
    .map((v) => ({ v, r: rand() }))
    .sort((a, b) => a.r - b.r)
    .map((x) => x.v);
}

const asHtml = (text: string) => text.trim().replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/\n/g, "<br>");
const PICTURE = /^data:image\/(jpeg|png|webp|gif);base64,[A-Za-z0-9+/=]+$/;
/** A card from typed text. With wrong choices it is multiple choice, the answer landing at a random letter; without, a flip card. */
export function ownCard(typed: NonNullable<Card["own"]>, id = `own-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, random = Math.random): Card {
  const [q, a] = [typed.q.trim(), typed.a.trim()];
  const others = [...new Set(typed.others.map((o) => o.trim()))].filter((o) => o && o !== a).slice(0, 7);
  // Tested because it lands inside an HTML attribute, and a card from a shared deck can carry anything here.
  const image = typed.image && PICTURE.test(typed.image) ? typed.image : undefined;
  const front = asHtml(q) + (image ? `<img src="${image}" alt="Picture for this question">` : "");
  const card: Card = { id, front, back: asHtml(a), own: { q, a, others, image } };
  if (!others.length) return card;
  const at = Math.floor(random() * (others.length + 1));
  const options = [...others.slice(0, at), a, ...others.slice(at)].map((text, i) => ({ key: String.fromCharCode(97 + i), html: asHtml(text) }));
  return { ...card, quiz: { prompt: card.front, options, answers: [options[at].key], extra: "", source: "Your card" } };
}

/** Band colours for a deck. Dark enough for white text, and none of the four that mean new, learning, review or wrong. */
export const DECK_COLORS: Record<string, string> = {
  Black: "#1d1d1f",
  Slate: "#475569",
  Navy: "#1e2f5c",
  Purple: "#6d28d9",
  Pink: "#a21caf",
  Rose: "#be185d",
  Maroon: "#7a1230",
  Brown: "#78471f",
  Gold: "#8f6200",
  Olive: "#56611a",
  Forest: "#14492f",
  Teal: "#0e7490",
};
