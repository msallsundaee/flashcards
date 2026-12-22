import assert from "node:assert/strict";
import { test } from "node:test";
import { ownCard } from "./cards.ts";
import { packDeck, unpackDeck } from "./share.ts";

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
