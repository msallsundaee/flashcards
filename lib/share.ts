// A deck as one file a classmate can import: the cards and their pictures, never the sender's progress, notes or flags.
import type { Card, Deck } from "./apkg";
import type { Edits } from "./cards";

/** The sender's answer fixes travel as the right answers, so a corrected deck arrives corrected. */
export function packDeck(deck: Deck, edits: Edits): string {
  const cards = deck.cards.map((c) => (c.quiz && edits[c.id]?.answers?.length ? { ...c, quiz: { ...c.quiz, answers: edits[c.id].answers } } : c));
  return JSON.stringify({ app: "flashcardx", v: 1, name: deck.name, color: deck.color, cards });
}

const text = (v: unknown) => (typeof v === "string" ? v : "");
const texts = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);

/** Read a shared deck. The file may come from anyone, so each field is checked and all card HTML goes through `clean`. */
export function unpackDeck(json: string, id: string, clean: (html: string) => string): Deck {
  let file;
  try {
    file = JSON.parse(json);
  } catch {}
  if (file?.app !== "flashcardx" || !Array.isArray(file.cards)) throw new Error("That file is not a deck. Choose an .apkg file or a deck shared from flashcardx.");
  // eslint-disable-next-line @typescript-eslint/no-explicit-any -- unknown shape, checked field by field
  const cards = file.cards.map((c: any, i: number): Card => {
    const card: Card = { id: `s${i}`, front: clean(text(c?.front)), back: clean(text(c?.back)) };
    if (c?.own) card.own = { q: text(c.own.q), a: text(c.own.a), others: texts(c.own.others), image: text(c.own.image) || undefined };
    if (!Array.isArray(c?.quiz?.options)) return card;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const options = c.quiz.options.slice(0, 26).map((o: any, n: number) => ({ was: o?.key, key: String.fromCharCode(97 + n), html: clean(text(o?.html)) }));
    const answers = options.filter((o: { was: unknown }) => texts(c.quiz.answers).includes(text(o.was))).map((o: { key: string }) => o.key);
    if (options.length < 2 || !answers.length) return card;
    card.quiz = { prompt: clean(text(c.quiz.prompt)), options: options.map(({ key, html }: { key: string; html: string }) => ({ key, html })), answers, extra: clean(text(c.quiz.extra)), source: text(c.quiz.source) };
    return card;
  });
  if (!cards.length) throw new Error("This deck has no cards.");
  return { id, name: text(file.name).trim().slice(0, 60) || "Shared deck", cards, builtIn: false, color: text(file.color) || undefined };
}
