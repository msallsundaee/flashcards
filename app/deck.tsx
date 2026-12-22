"use client";

import "./deck.css";
import { Dialog } from "./card";
import { useState } from "react";
import type { Deck } from "@/lib/apkg";
import { KNOWN_DAYS, breakdown, missedToday, mostMissed, plain } from "@/lib/cards";
import { allowMore, loadEdits, loadMisses, studyAllToday, today } from "@/lib/store";

const WEEKS = KNOWN_DAYS / 7;
const PARTS = [
  { key: "fresh", label: "Not started", hint: "" },
  { key: "learning", label: "Learning", hint: "still on the first steps" },
  { key: "reviewing", label: "Reviewing", hint: `comes back in under ${WEEKS} weeks` },
  { key: "known", label: "Known well", hint: `${WEEKS} weeks or more between reviews` },
] as const;

type Row = { id: string; n: number; text: string; times?: number };

export default function DeckPage({ deck, onBack, onOpen, onRename }: { deck: Deck; onBack: () => void; onOpen: (query: string) => void; onRename: (name: string) => void }) {
  const [renaming, setRenaming] = useState(false);
  const [name, setName] = useState(deck.name);
  // How many cards to study this session: all that are waiting, a preset, or a typed number.
  const [choice, setChoice] = useState("all");
  const [size, setSize] = useState("");
  const last = deck.cards.length;
  // Read once on mount: the page remounts whenever the user comes back to it.
  const [saved] = useState(() => {
    const t = today(deck);
    const misses = loadMisses(deck.id);
    const edits = loadEdits(deck.id);
    const row = (id: string): Row => {
      const i = deck.cards.findIndex((c) => c.id === id);
      return { id, n: i + 1, text: plain(deck.cards[i].quiz?.prompt ?? deck.cards[i].front), times: misses[id]?.n };
    };
    return {
      ...t,
      parts: breakdown(t.ids, t.progress),
      missedNow: missedToday(misses, t.ids, Date.now()).length,
      worst: mostMissed(misses, t.ids, 10).map(row),
      flagged: t.ids.filter((id) => edits[id]?.flag).map(row),
    };
  });
  const { counts, total, more, parts, missedNow, worst, flagged } = saved;
  const pct = (n: number) => Math.round((n / last) * 100);
  const session = Math.min(total, Math.max(0, Math.floor(Number(choice === "custom" ? size : choice)) || 0)) || total;
  const start = () => onOpen(session < total ? `mode=study&n=${session}` : "mode=study");

  return (
    <main className="dp">
      <header className="study-head">
        <button className="icon-btn" onClick={onBack} aria-label="Back to decks">
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M12 4l-6 6 6 6" />
          </svg>
        </button>
        <div className="study-title">
          <h1>{deck.name}</h1>
        </div>
        <button
          className="btn btn-shell head-end"
          aria-haspopup="dialog"
          onClick={() => {
            setName(deck.name);
            setRenaming(true);
          }}
        >
          Rename
        </button>
      </header>

      <div className="dp-grid">
        <section className="label">
          <div className="band band-ink">
            <h2 className="band-state">Today</h2>
            <span className="band-no">
              {last} <small>cards</small>
            </span>
          </div>
          <div className="dp-body">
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
            {total > 0 ? (
              <>
                {total > 1 && (
                  <div className="dp-size">
                    <label className="row">
                      <span className="row-text">Cards this session</span>
                      <select value={choice} onChange={(e) => setChoice(e.target.value)}>
                        <option value="all">All</option>
                        {[10, 20, 30, 50, 100]
                          .filter((n) => n < total)
                          .map((n) => (
                            <option key={n} value={n}>
                              {n}
                            </option>
                          ))}
                        <option value="custom">Custom</option>
                      </select>
                    </label>
                    {choice === "custom" && (
                      <label className="row">
                        <span className="row-text">How many</span>
                        <input type="number" inputMode="numeric" min={1} max={total} placeholder={String(total)} autoFocus value={size} onChange={(e) => setSize(e.target.value)} onKeyDown={(e) => e.key === "Enter" && start()} />
                      </label>
                    )}
                  </div>
                )}
                <button className="btn btn-ink" onClick={start}>
                  Study {session} {session === 1 ? "card" : "cards"}
                </button>
              </>
            ) : more > 0 ? (
              <button
                className="btn btn-ink"
                onClick={() => {
                  allowMore(deck.id, more);
                  onOpen("mode=study");
                }}
              >
                Study {more} more new {more === 1 ? "card" : "cards"}
              </button>
            ) : (
              <p className="deck-status">Nothing due today. Come back tomorrow.</p>
            )}
            {saved.unseen > counts.fresh && (
              <button
                className="btn btn-line"
                onClick={() => {
                  studyAllToday(deck);
                  onOpen("mode=study");
                }}
              >
                Study all {saved.unseen} new cards
              </button>
            )}
          </div>
        </section>

        <section className="label">
          <div className="band band-ink">
            <h2 className="band-state">Progress</h2>
          </div>
          <div className="dp-body">
            <div className="dp-bar" aria-hidden="true">
              {PARTS.map((p) => parts[p.key] > 0 && <i key={p.key} data-part={p.key} style={{ flexGrow: parts[p.key] }} />)}
            </div>
            <dl className="dp-legend">
              {PARTS.map((p) => (
                <div key={p.key} data-part={p.key}>
                  <dt>
                    <i aria-hidden="true" />
                    <span>
                      {p.label}
                      {p.hint && <small>{p.hint}</small>}
                    </span>
                  </dt>
                  <dd>
                    <b>{parts[p.key]}</b> {pct(parts[p.key])}%
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="lot">
            <span>{pct(last - parts.fresh)}% started</span>
            <span>{pct(parts.known)}% known well</span>
          </div>
        </section>

        <section className="label">
          <div className="band band-ink">
            <h2 className="band-state">Missed</h2>
          </div>
          <div className="dp-body">
            {worst.length === 0 ? (
              <p className="deck-status">No misses yet. Cards you get wrong will be listed here.</p>
            ) : (
              <>
                <h3 className="dp-sub">
                  Missed today <b>{missedNow}</b>
                </h3>
                {missedNow > 0 ? (
                  <button className="btn btn-ink" onClick={() => onOpen("mode=review&set=missed-today")}>
                    Review {missedNow} missed today
                  </button>
                ) : (
                  <p className="deck-status">Nothing missed today.</p>
                )}
                <h3 className="dp-sub">Most missed</h3>
                <Rows rows={worst} />
                <button className="btn btn-line" onClick={() => onOpen("mode=review&set=most-missed")}>
                  Review these {worst.length}
                </button>
              </>
            )}
          </div>
        </section>

        {flagged.length > 0 && (
          <section className="label">
            <div className="band band-ink">
              <h2 className="band-state">Flagged</h2>
              <span className="band-no">
                {flagged.length} <small>{flagged.length === 1 ? "card" : "cards"}</small>
              </span>
            </div>
            <div className="dp-body">
              <Rows rows={flagged.slice(0, 10).map((r) => ({ ...r, times: undefined }))} />
              {flagged.length > 10 && <p className="deck-status">And {flagged.length - 10} more.</p>}
              <button className="btn btn-line" onClick={() => onOpen("mode=review&set=flagged")}>
                Review {flagged.length} flagged
              </button>
            </div>
          </section>
        )}
      </div>
      <Dialog open={renaming} onClose={() => setRenaming(false)} label="Rename deck">
        <section className="label">
          <div className="band band-ink">
            <h2 className="band-state">Rename deck</h2>
          </div>
          <form
            className="dialog-body"
            onSubmit={(e) => {
              e.preventDefault();
              if (!name.trim()) return;
              onRename(name.trim());
              setRenaming(false);
            }}
          >
            <label className="field">
              Deck name
              <input type="text" value={name} maxLength={60} data-focus onChange={(e) => setName(e.target.value)} />
            </label>
            <div className="dialog-actions">
              <button className="btn btn-ink" type="submit" disabled={!name.trim()}>
                Save
              </button>
              <button className="btn btn-line" type="button" onClick={() => setRenaming(false)}>
                Cancel
              </button>
            </div>
          </form>
        </section>
      </Dialog>
    </main>
  );
}

function Rows({ rows }: { rows: Row[] }) {
  return (
    <ol className="dp-list">
      {rows.map((r) => (
        <li key={r.id}>
          <b>
            <span className="sr-only">Card </span>
            {String(r.n).padStart(3, "0")}
          </b>
          <span className="dp-q">{r.text}</span>
          {r.times !== undefined && (
            <span className="dp-times">
              <span aria-hidden="true">×{r.times}</span>
              <span className="sr-only">
                missed {r.times} {r.times === 1 ? "time" : "times"}
              </span>
            </span>
          )}
        </li>
      ))}
    </ol>
  );
}
