"use client";

import { useState } from "react";
import type { Deck } from "@/lib/apkg";
import { QUOTES } from "@/lib/quotes";
import { today, type Settings } from "@/lib/store";
import { Fan } from "../illustrations/fan";

/** The top of the shelf: a greeting, how much is waiting, and a line to study by. */
export function Greeting({ decks, settings }: { decks: Deck[] | null; settings: Settings }) {
  // Read once on mount: the shelf remounts whenever a study session ends.
  const [now] = useState(() => {
    const hour = new Date().getHours();
    return {
      greeting: hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening",
      total: (decks ?? []).reduce((n, deck) => n + today(deck, settings).total, 0),
      quote: QUOTES[Math.floor(Math.random() * QUOTES.length)],
    };
  });
  const { total } = now;

  return (
    <section className="hello" aria-label="Today">
        <p className="hello-title">{now.greeting}</p>
        <p className="hello-line">
          {total > 0 ? (
            <>
              <b>{total}</b> {total === 1 ? "card" : "cards"}
              {decks && decks.length > 1 ? ` in ${decks.length} decks` : ""}. Study well.
            </>
          ) : !decks ? (
            "Just a moment."
          ) : decks.length === 0 ? (
            "Add a deck to start."
          ) : (
            "All done for today."
          )}
        </p>
        <p className="hello-quote">
          &ldquo;{now.quote[0]}&rdquo; <span>{now.quote[1]}</span>
        </p>
        {/* Clips the hand at the panel's foot but lets it rise past the top edge. */}
        <div className="fan-wrap">
          <Fan />
        </div>
    </section>
  );
}
