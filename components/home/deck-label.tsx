"use client";

import { useState } from "react";
import type { Deck } from "@/lib/apkg";
import { DECK_COLORS, breakdown } from "@/lib/cards";
import { allowMore, today, type Settings } from "@/lib/store";
import { Quiet, Rack, Resting } from "../illustrations/scenes";
import { Dialog } from "../ui/dialog";

/** One deck on the home page. */
export function DeckLabel({ deck, index, settings, onOpen, onDelete }: { deck: Deck; index: number; settings: Settings; onOpen: (query: string) => void; onDelete: () => void }) {
  // Read once on mount: the shelf remounts whenever a study session ends.
  const [now] = useState(() => {
    const t = today(deck, settings);
    const parts = breakdown(t.ids, t.progress);
    const pct = (n: number) => Math.round((n / Math.max(1, t.ids.length)) * 100);
    return { ...t, parts, started: pct(t.ids.length - parts.fresh), known: pct(parts.known) };
  });
  const [confirming, setConfirming] = useState(false);
  const { counts, total, more } = now;

  return (
    // The label sits on a stack: one sheet beneath it, two for a big deck. --i staggers the entrance.
    <li className="deck-stack" data-thick={deck.cards.length > 200 || undefined} style={{ "--i": index } as React.CSSProperties}>
     {/* The whole label opens the deck; its own buttons keep their jobs, and "See progress" is the keyboard way in. */}
     <article className="label deck" style={{ "--deck": DECK_COLORS[deck.color ?? ""] } as React.CSSProperties} onClick={(e) => !(e.target as HTMLElement).closest("button") && onOpen("")}>
      <div className="band band-ink">
        <h2 className="band-name">{deck.name}</h2>
        <span className="band-no">
          {deck.cards.length} <small>cards</small>
        </span>
      </div>
      {/* How far through the deck: learning, reviewing, known well; the rest is not started. The lot line says it in words. */}
      <div className="dp-bar deck-fill" aria-hidden="true">
        {(["learning", "reviewing", "known", "fresh"] as const).map((part) => now.parts[part] > 0 && <i key={part} data-part={part} style={{ flexGrow: now.parts[part] }} />)}
      </div>
      <div className="deck-body">
        <dl className="tally">
          <div data-state="new" data-empty={counts.fresh === 0 || undefined}>
            <dt>New</dt>
            <dd>{counts.fresh}</dd>
          </div>
          <div data-state="learning" data-empty={counts.learning === 0 || undefined}>
            <dt>Learning</dt>
            <dd>{counts.learning}</dd>
          </div>
          <div data-state="review" data-empty={counts.due === 0 || undefined}>
            <dt>Due</dt>
            <dd>{counts.due}</dd>
          </div>
        </dl>
        <div className="deck-actions">
          {total > 0 ? (
            <button className="btn btn-ink" onClick={() => onOpen("mode=study")}>
              Study {total} {total === 1 ? "card" : "cards"}
            </button>
          ) : more > 0 ? (
            <button
              className="btn btn-ink"
              onClick={() => {
                allowMore(deck.id, more, settings);
                onOpen("mode=study");
              }}
            >
              Study {more} more new {more === 1 ? "card" : "cards"}
            </button>
          ) : (
            <Quiet art={deck.cards.length ? <Resting /> : <Rack />}>{deck.cards.length ? "Nothing due today. Come back tomorrow." : "No cards yet. Open the deck to write some."}</Quiet>
          )}
          <button className="btn btn-line" onClick={() => onOpen("")}>
            See progress
          </button>
        </div>
      </div>
      <div className="lot">
        <span>
          {now.started}% started · {now.known}% known well
        </span>
        {!deck.builtIn && (
          <button className="link" onClick={() => setConfirming(true)}>
            Delete
          </button>
        )}
      </div>
     </article>
      <Dialog open={confirming} onClose={() => setConfirming(false)} label="Delete deck">
        <section className="label">
          <div className="band band-ink">
            <h2 className="band-state">Delete deck</h2>
          </div>
          <div className="dialog-body">
            <p>
              Delete <b>{deck.name}</b>? Its progress, notes and flags go with it. This cannot be undone.
            </p>
            <div className="dialog-actions">
              <button className="btn btn-danger" onClick={onDelete}>
                Delete
              </button>
              <button className="btn btn-line" data-focus onClick={() => setConfirming(false)}>
                Keep
              </button>
            </div>
          </div>
        </section>
      </Dialog>
    </li>
  );
}
