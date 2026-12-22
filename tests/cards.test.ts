import assert from "node:assert/strict";
import { test } from "node:test";
import { addMiss, breakdown, isPositional, matches, missedToday, mostMissed, optionOrder, ownCard, plain, present, type Quiz } from "../lib/cards.ts";

const opts = (...texts: string[]) => texts.map((html, i) => ({ key: String.fromCharCode(97 + i), html }));
const quiz = (answers: string[], ...texts: string[]): Quiz => ({ prompt: "q", options: opts(...texts), answers, extra: "", source: "" });

test("positional options are detected, ordinary ones are not", () => {
  for (const t of ["1st &amp; 3rd choices only", "All of the above", "C &amp; D", "All", "None of the above", "All except 6th choice", "Both A and B", "Last 2 choices only", "A or C", "Option 5", "Any", "Either", "A only", "Only B", "A/B", "1st and 3rd", "The latter", "None"]) {
    assert.equal(isPositional(opts("x", t)), true, t);
  }
  for (const t of ["Volumetric Pipet", "Low albumin and gamma globulin", "Increased glucose, both blood &amp; urine", "Vitamin D", "2M"]) {
    assert.equal(isPositional(opts("x", t)), false, t);
  }
});

test("shuffling re-letters options and keeps the answer on the right text", () => {
  const q = quiz(["c"], "ten", "one", "two", "point two");
  let n = 0;
  const order = optionOrder(q, true, () => [0.9, 0.1, 0.5, 0.3][n++]); // -> b, d, c, a
  assert.deepEqual(order, ["b", "d", "c", "a"]);
  const shown = present(q, undefined, order);
  assert.deepEqual(shown.options.map((o) => o.html), ["one", "point two", "two", "ten"]);
  assert.deepEqual(shown.answers, ["c"]); // "two" now sits third
  assert.equal(shown.options.find((o) => o.key === shown.answers[0])!.html, "two");
});

test("no shuffle when off or when options are positional; a corrected answer wins", () => {
  const q = quiz(["a"], "x", "y", "All of the above");
  assert.deepEqual(optionOrder(q, true, () => 0.5), ["a", "b", "c"]);
  assert.deepEqual(optionOrder(quiz(["a"], "x", "y"), false), ["a", "b"]);
  assert.deepEqual(present(q, { answers: ["c"] }, ["a", "b", "c"]).answers, ["c"]);
  assert.deepEqual(present(q, { answers: [] }, ["a", "b", "c"]).answers, ["a"]); // empty correction is ignored
});

test("misses: counted, listed for today, ranked by count", () => {
  const now = new Date(2026, 11, 18, 15).getTime();
  let m = addMiss({}, "a", now - 3 * 86_400_000);
  m = addMiss(addMiss(addMiss(m, "b", now), "b", now), "c", now);
  assert.equal(m.b.n, 2);
  assert.deepEqual(missedToday(m, ["a", "b", "c", "d"], now), ["b", "c"]);
  assert.deepEqual(mostMissed(m, ["a", "b", "c", "d"], 2), ["b", "c"]);
});

test("progress breakdown and plain text", () => {
  const s = (ivl: number) => ({ ivl, ease: 2.5, due: 0, reps: 1, lapses: 0 });
  assert.deepEqual(breakdown(["a", "b", "c", "d", "e"], { a: s(0), b: s(5), c: s(21), d: s(90) }), { fresh: 1, learning: 1, reviewing: 1, known: 2 });
  assert.equal(plain('<div class="q">A &amp; B <img src="x"> c</div>'), "A & B [image] c");
});

test("in the deck's own order the deck's letters are kept, even when one is missing", () => {
  const q: Quiz = { prompt: "q", options: [{ key: "b", html: "x" }, { key: "c", html: "y" }, { key: "d", html: "z" }], answers: ["c"], extra: "", source: "" };
  const shown = present(q, undefined, ["b", "c", "d"]);
  assert.deepEqual(shown.options.map((o) => o.key), ["b", "c", "d"]);
  assert.deepEqual(shown.answers, ["c"]);
  assert.deepEqual(present(q, { answers: ["a"] }, ["b", "c", "d"]).answers, ["c"]); // a fix naming a missing option is ignored
});

test("search needs every word, in any order and any case; an empty search finds everything", () => {
  const text = "volumetric pipet, two etched bands";
  assert.ok(matches(text, "Bands  PIPET"));
  assert.ok(matches(text, "   "));
  assert.ok(!matches(text, "pipet mohr"));
});

test("a typed card is a flip card, or multiple choice once it has wrong choices", () => {
  const flip = ownCard({ q: " pH < 7? ", a: "Acid\n& sour", others: ["", " "] }, "x");
  assert.equal(flip.front, "pH &lt; 7?");
  assert.equal(flip.back, "Acid<br>&amp; sour");
  assert.equal(flip.quiz, undefined);
  const mc = ownCard({ q: "q", a: "right", others: ["w1", "right", "w1", "w2"] }, "x", () => 0.5);
  assert.deepEqual(mc.quiz?.options.map((o) => o.html), ["w1", "right", "w2"]);
  assert.deepEqual(mc.quiz?.answers, [mc.quiz?.options[1].key]);
});
