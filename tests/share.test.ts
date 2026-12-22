import assert from "node:assert/strict";
import { test } from "node:test";
import type { Deck } from "../lib/apkg.ts";
import { ownCard } from "../lib/cards.ts";
import { packDeck, packLink, unpackDeck, unpackLink } from "../lib/share.ts";

const clean = (html: string) => html.replace(/<script.*?<\/script>/g, "");
const deck = {
  id: "d",
  name: "Mine",
  builtIn: true,
  color: "Teal",
  cards: [ownCard({ q: "q", a: "right", others: ["wrong"], image: "data:image/jpeg;base64,AAAA" }, "own-1", () => 0), { id: "2", front: "f", back: "b" }],
};

test("a shared deck arrives whole, with answer fixes applied and nothing personal", () => {
  const json = packDeck(deck, { "own-1": { answers: ["b"], note: "secret", flag: true } });
  assert.ok(!json.includes("secret"));
  const got = unpackDeck(json, "new", clean);
  assert.deepEqual([got.id, got.name, got.color, got.builtIn, got.cards.length], ["new", "Mine", "Teal", false, 2]);
  assert.deepEqual(got.cards[0].quiz?.answers, ["b"]);
  assert.match(got.cards[0].front, /<img src="data:image\/jpeg;base64,AAAA"/);
});

test("an answer fixed on an own card stays fixed when the receiver edits or passes it on", () => {
  const card = ownCard({ q: "q", a: "x", others: ["y", "z"] }, "1", () => 0.5);
  const send = (answers: string[]) => unpackDeck(packDeck({ ...deck, cards: [card] }, { "1": { answers } }), "new", clean).cards[0];
  assert.deepEqual(send(["a"]).own, { q: "q", a: "y", others: ["x", "z"], image: undefined });
  // Two right answers cannot be typed in the card form, so it arrives as a plain quiz card.
  assert.equal(send(["a", "b"]).own, undefined);
  assert.deepEqual(send(["a", "b"]).quiz?.answers, ["a", "b"]);
});

test("a shared file is not trusted", () => {
  assert.throws(() => unpackDeck("nope", "x", clean), /not a deck/);
  assert.throws(() => unpackDeck('{"app":"other","cards":[]}', "x", clean), /not a deck/);
  const s = "<script>x</script>";
  const bad = { app: "flashcardx", cards: [null, { front: 5, back: s, quiz: { prompt: s, options: [{ key: "z", html: s }, { key: s, html: "ok" }], answers: ["z"], extra: s } }] };
  const got = unpackDeck(JSON.stringify(bad), "x", clean);
  assert.ok(!JSON.stringify(got).includes("script"));
  assert.deepEqual(got.cards[1].quiz?.answers, ["a"]);
  // A picture that is not plain image data never reaches the card's HTML.
  assert.equal(ownCard({ q: "q", a: "a", others: [], image: 'x" onerror="alert(1)' }).front, "q");
});

const mine = (cards: Deck["cards"], builtIn = false): Deck => ({ id: "d", name: "Tubes é", color: "Teal", builtIn, cards });

test("a deck fits in a link and comes back the same, with a fixed answer", async () => {
  const cards = [ownCard({ q: "a < b?", a: "x", others: ["y", "z"] }, "1", () => 0.5), ownCard({ q: "flip", a: "back", others: [] }, "2")];
  const path = await packLink(mine(cards), { "1": { answers: ["a"] } });
  const got = await unpackLink(path!.split("#deck=")[1], "new");
  assert.deepEqual([got.name, got.color, got.cards.length, got.builtIn], ["Tubes é", "Teal", 2, false]);
  assert.deepEqual(got.cards[0].own, { q: "a < b?", a: "y", others: ["x", "z"], image: undefined });
  assert.ok(!got.cards[0].front.includes("a < b"));
  assert.equal(got.cards[1].quiz, undefined);
});

test("decks that do not fit have no link, and built-in decks use their address", async () => {
  const plain = { id: "2", front: "f", back: "b" };
  assert.equal(await packLink(mine([plain]), {}), null);
  assert.equal(await packLink(mine([ownCard({ q: "q", a: "a", others: [], image: "data:image/png;base64,AA" })]), {}), null);
  const long = Array.from({ length: 900 }, (_, i) => ownCard({ q: `${Math.sin(i)}`, a: `${Math.cos(i)}`, others: [] }));
  assert.equal(await packLink(mine(long), {}), null);
  assert.equal(await packLink(mine([plain], true), {}), "/?deck=d");
});

test("a broken or cut link says so", async () => {
  for (const code of ["", "%%%", "abcd", "A".repeat(9000)]) await assert.rejects(unpackLink(code, "x"), /not complete/);
});
