import assert from "node:assert/strict";
import { test } from "node:test";
import { swipeOutcome } from "../lib/swipe.ts";

test("a swipe rates only when it is far enough or a real flick", () => {
  assert.equal(swipeOutcome(110, 0, 350), "good");
  assert.equal(swipeOutcome(-110, 0, 350), "again");
  assert.equal(swipeOutcome(90, 0, 350), null, "short and slow springs back");
  assert.equal(swipeOutcome(-40, -0.9, 350), "again", "a flick counts early");
  assert.equal(swipeOutcome(12, 2, 350), null, "a twitch does not");
  assert.equal(swipeOutcome(150, -0.9, 350), null, "flicking back cancels");
  assert.equal(swipeOutcome(130, 0, 900), "good", "wide cards need no longer drag");
  assert.equal(swipeOutcome(0, 0, 350), null);
});
