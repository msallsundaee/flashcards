import assert from "node:assert/strict";
import { test } from "node:test";
import { intervalLabel, nextState, pickNext, type Progress } from "../lib/srs.ts";

const now = new Date(2026, 11, 18, 23, 0).getTime(); // 11pm
const DAY = 86_400_000;

test("new card: again/hard stay in learning, good/easy graduate", () => {
  assert.equal(nextState(undefined, "again", now).due, now + 60_000);
  assert.equal(nextState(undefined, "hard", now).ivl, 0);
  assert.equal(nextState(undefined, "good", now).ivl, 1);
  assert.equal(nextState(undefined, "easy", now).ivl, 4);
});

test("day intervals are due from midnight, not 24h after an 11pm review", () => {
  const s = nextState(undefined, "good", now);
  assert.ok(s.due < now + DAY && s.due > now);
});

test("review card: intervals grow, a lapse resets to learning and lowers ease", () => {
  const r = { ivl: 10, ease: 2.5, due: now, reps: 3, lapses: 0 };
  assert.equal(nextState(r, "good", now).ivl, 25);
  assert.ok(nextState(r, "easy", now).ivl > 25);
  assert.equal(nextState(r, "hard", now).ivl, 12);
  const lapse = nextState(r, "again", now);
  assert.deepEqual([lapse.ivl, lapse.lapses, lapse.ease], [0, 1, 2.3]);
  assert.equal(nextState({ ...r, ease: 1.3 }, "again", now).ease, 1.3); // floor
});

test("labels", () => {
  assert.equal(intervalLabel(undefined, "again", now), "1 min");
  assert.equal(intervalLabel(undefined, "good", now), "1 day");
  assert.equal(intervalLabel({ ivl: 30, ease: 2.5, due: now, reps: 5, lapses: 0 }, "good", now), "2.5 mo");
});

test("pickNext order: ready learning, then due, then new within the limit, then waiting learning", () => {
  const ids = ["a", "b", "c", "d"];
  const p: Progress = {
    a: { ivl: 0, ease: 2.5, due: now + 60_000, reps: 1, lapses: 0 }, // learning, not ready
    b: { ivl: 3, ease: 2.5, due: now - DAY, reps: 2, lapses: 0 }, // due
  };
  assert.equal(pickNext(ids, p, now, 5).id, "b");
  assert.deepEqual(pickNext(ids, p, now, 5).counts, { fresh: 2, learning: 1, due: 1 });
  delete p.b;
  assert.equal(pickNext(["a", "c"], p, now, 1).id, "c");
  assert.equal(pickNext(["a", "c"], p, now, 0).id, "a"); // nothing else: show the learning card early
  assert.equal(pickNext(["a"], p, now + 120_000, 0).id, "a");
  assert.equal(pickNext([], {}, now, 5).id, null);
});
