// A deck as one file a classmate can import: the cards and their pictures, never the sender's progress, notes or flags.
import type { Card, Deck } from "./apkg";
import { DECK_COLORS, ownCard, type Edits } from "./cards.ts";

/** What was typed on an own card, with an answer fixed while studying put in as the right one. Null when it cannot be said that way. */
function typed({ own, quiz }: Card, fix: string[] | undefined): Card["own"] | null {
  if (!own || !quiz || !fix?.length) return own;
  if (fix.length > 1) return null;
  const at = quiz.options.findIndex((o) => o.key === quiz.answers[0]);
  const choices = [...own.others.slice(0, at), own.a, ...own.others.slice(at)];
  const right = quiz.options.findIndex((o) => o.key === fix[0]);
  return choices[right] ? { ...own, a: choices[right], others: choices.filter((_, i) => i !== right) } : null;
}

/** The sender's answer fixes travel as the right answers, so a corrected deck arrives corrected. */
export function packDeck(deck: Deck, edits: Edits): string {
  const cards = deck.cards.map((c) => (c.quiz && edits[c.id]?.answers?.length ? { ...c, own: typed(c, edits[c.id].answers), quiz: { ...c.quiz, answers: edits[c.id].answers } } : c));
  return JSON.stringify({ app: "flashcardx", v: 1, name: deck.name, color: deck.color, cards });
}

const text = (v: unknown) => (typeof v === "string" ? v : "");
const texts = (v: unknown) => (Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : []);
const shade = (v: unknown) => (Object.hasOwn(DECK_COLORS, text(v)) ? text(v) : undefined);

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
  return { id, name: text(file.name).trim().slice(0, 60) || "Shared deck", cards, builtIn: false, color: shade(file.color) };
}

// shortcut: there is no server, so the cards travel inside the link. Some chat apps cut very long ones; store decks online if this gets in the way.
const LONGEST = 8000;

const through = async (bytes: Uint8Array<ArrayBuffer>, step: CompressionStream | DecompressionStream) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(step)).arrayBuffer());

/** The path that opens this deck elsewhere, or null when it does not fit. After "#" nothing is sent to the site's server. */
export async function packLink(deck: Deck, edits: Edits): Promise<string | null> {
  if (deck.builtIn) return `/?deck=${encodeURIComponent(deck.id)}`;
  const k: string[][] = [];
  for (const card of deck.cards) {
    const own = typed(card, edits[card.id]?.answers);
    if (!own || own.image) return null;
    k.push([own.q, own.a, ...own.others]);
  }
  const bytes = await through(new TextEncoder().encode(JSON.stringify({ n: deck.name, c: deck.color, k })), new CompressionStream("deflate-raw"));
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  const path = `/#deck=${btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "")}`;
  return path.length > LONGEST ? null : path;
}

/** Read a link's cards. Anyone can write a link, so only typed text is taken from it, and ownCard escapes that. */
export async function unpackLink(code: string, id: string): Promise<Deck> {
  let file;
  try {
    // The length limit also keeps a hostile link from unpacking into something enormous.
    if (code.length <= LONGEST) {
      const bin = atob(code.replace(/-/g, "+").replace(/_/g, "/"));
      file = JSON.parse(new TextDecoder().decode(await through(Uint8Array.from(bin, (c) => c.charCodeAt(0)), new DecompressionStream("deflate-raw"))));
    }
  } catch {}
  const cards = (Array.isArray(file?.k) ? file.k : [])
    .map(texts)
    .filter(([q, a]: string[]) => q?.trim() && a?.trim())
    .map(([q, a, ...others]: string[], i: number) => ownCard({ q, a, others }, `s${i}`));
  if (!cards.length) throw new Error("That deck link is not complete. Ask for it again, or for the deck as a file.");
  return { id, name: text(file.n).trim().slice(0, 60) || "Shared deck", cards, builtIn: false, color: shade(file.c) };
}
