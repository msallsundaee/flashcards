"use client";

import "./deck.css";
import { CardForm } from "../card/card-form";
import { Quiet, Rack, Resting, Spotless, Tube } from "../illustrations/scenes";
import { Dialog } from "../ui/dialog";
import { Share } from "./share";
import { useState } from "react";
import type { Card, Deck } from "@/lib/apkg";
import { DECK_COLORS, KNOWN_DAYS, breakdown, missedToday, mostMissed, plain } from "@/lib/cards";
import { allowMore, loadEdits, loadMisses, loadSession, resetProgress, saveSession, studyAllToday, today } from "@/lib/store";

const WEEKS = KNOWN_DAYS / 7;
const PARTS = [
  { key: "fresh", label: "Not started", hint: "" },
  { key: "learning", label: "Learning", hint: "still on the first steps" },
  { key: "reviewing", label: "Reviewing", hint: `comes back in under ${WEEKS} weeks` },
  { key: "known", label: "Known well", hint: `${WEEKS} weeks or more between reviews` },
] as const;

type Row = { id: string; n: number; text: string; times?: number };

export default function DeckPage({ deck, folders, onBack, onOpen, onEdit, onCards }: { deck: Deck; /** Every folder in use. */ folders: string[]; onBack: () => void; onOpen: (query: string) => void; onEdit: (name: string, color: string | undefined, folder: string | undefined) => void; onCards: (cards: Card[]) => Promise<Deck> }) {
  const [renaming, setRenaming] = useState(false);
  const [name, setName] = useState(deck.name);
  const [color, setColor] = useState(deck.color ?? "Black");
  const [folder, setFolder] = useState(deck.folder ?? "");
  // null while an existing folder (or none) is chosen; the typed name otherwise.
  const [newFolder, setNewFolder] = useState<string | null>(null);
  // How many cards to study this session: all that are waiting, a preset, or a typed number.
  const [{ choice, size }, setSession] = useState(loadSession);
  const pickSession = (next: { choice: string; size: string }) => {
    saveSession(next);
    setSession(next);
  };
  const [resetting, setResetting] = useState(false);
  const [adding, setAdding] = useState(false);
  const [sharing, setSharing] = useState(false);
  const last = deck.cards.length;
  // Read on mount (the page remounts whenever the user comes back to it) and again after a reset or an added card.
  const read = (from = deck) => {
    const t = today(from);
    const misses = loadMisses(deck.id);
    const edits = loadEdits(deck.id);
    const row = (id: string): Row => {
      const i = from.cards.findIndex((c) => c.id === id);
      return { id, n: i + 1, text: plain(from.cards[i].quiz?.prompt ?? from.cards[i].front), times: misses[id]?.n };
    };
    return {
      ...t,
      parts: breakdown(t.ids, t.progress),
      missedNow: missedToday(misses, t.ids, Date.now()).length,
      worst: mostMissed(misses, t.ids, 10).map(row),
      flagged: t.ids.filter((id) => edits[id]?.flag).map(row),
    };
  };
  const [saved, setSaved] = useState(() => read());
  const { counts, total, more, parts, missedNow, worst, flagged } = saved;
  const pct = (n: number) => Math.round((n / Math.max(1, last)) * 100);
  const presets = [10, 20, 30, 50, 100].filter((n) => n < total);
  // A remembered preset can be larger than what this deck has waiting; that means all of it.
  const picked = choice === "custom" || presets.includes(Number(choice)) ? choice : "all";
  const session = Math.min(total, Math.max(0, Math.floor(Number(picked === "custom" ? size : picked)) || 0)) || total;
  const start = () => onOpen(session < total ? `mode=study&n=${session}` : "mode=study");

  return (
    <main className="dp" style={{ "--deck": DECK_COLORS[deck.color ?? ""] } as React.CSSProperties}>
      <header className="study-head">
        <button className="icon-btn" onClick={onBack} aria-label="Back to decks">
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M12 4l-6 6 6 6" />
          </svg>
        </button>
        <div className="study-title">
          <h1>{deck.name}</h1>
        </div>
        <button className="icon-btn head-end" onClick={() => onOpen("mode=browse")} aria-label="Search cards">
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <circle cx="9" cy="9" r="5.5" />
            <path d="M13.2 13.2L17 17" />
          </svg>
        </button>
        <button
          className="icon-btn"
          aria-label="Edit deck"
          aria-haspopup="dialog"
          onClick={() => {
            setName(deck.name);
            setColor(deck.color ?? "Black");
            setFolder(deck.folder ?? "");
            setNewFolder(null);
            setRenaming(true);
          }}
        >
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M4 16l.8-3.4 8.6-8.6 2.6 2.6-8.6 8.6zM11.6 5.8l2.6 2.6" />
          </svg>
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
                      <select value={picked} onChange={(e) => pickSession({ choice: e.target.value, size })}>
                        <option value="all">All</option>
                        {presets.map((n) => (
                          <option key={n} value={n}>
                            {n}
                          </option>
                        ))}
                        <option value="custom">Custom</option>
                      </select>
                    </label>
                    {picked === "custom" && (
                      <label className="row">
                        <span className="row-text">How many</span>
                        <input type="number" inputMode="numeric" min={1} max={total} placeholder={String(total)} value={size} onChange={(e) => pickSession({ choice, size: e.target.value })} onKeyDown={(e) => e.key === "Enter" && start()} />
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
              <Quiet art={last ? <Resting /> : <Rack />}>{last ? "Nothing due today. Come back tomorrow." : "No cards yet. Write the first one."}</Quiet>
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
            <div className="dp-pair">
              <button className={last ? "btn btn-line" : "btn btn-ink"} aria-haspopup="dialog" onClick={() => setAdding(true)}>
                Add a card
              </button>
              {last > 0 && (
                <button className="btn btn-line" aria-haspopup="dialog" onClick={() => setSharing(true)}>
                  Share
                </button>
              )}
            </div>
          </div>
        </section>

        <section className="label">
          <div className="band band-ink">
            <h2 className="band-state">Progress</h2>
          </div>
          <div className="dp-body">
            <div className="dp-progress">
              <Tube parts={parts} />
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
            {last > 0 && (
              <button className="btn btn-line" onClick={() => onOpen("mode=browse")}>
                Browse all {last} cards
              </button>
            )}
          </div>
          <div className="lot">
            <span>{pct(last - parts.fresh)}% started</span>
            <span>{pct(parts.known)}% known well</span>
            {parts.fresh < last && (
              <button className="link" aria-haspopup="dialog" onClick={() => setResetting(true)}>
                Reset
              </button>
            )}
          </div>
        </section>

        <section className="label">
          <div className="band band-ink">
            <h2 className="band-state">Missed</h2>
          </div>
          <div className="dp-body">
            {worst.length === 0 ? (
              <Quiet art={<Spotless />}>No misses yet. Cards you get wrong will be listed here.</Quiet>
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
      <Dialog open={adding} onClose={() => setAdding(false)} label="New card" keep>
        <CardForm onSave={async (card) => setSaved(read(await onCards([...deck.cards, card])))} onClose={() => setAdding(false)} />
      </Dialog>
      <Dialog open={sharing} onClose={() => setSharing(false)} label="Share deck">
        <Share deck={deck} onClose={() => setSharing(false)} />
      </Dialog>
      <Dialog open={resetting} onClose={() => setResetting(false)} label="Reset progress">
        <section className="label">
          <div className="band band-ink">
            <h2 className="band-state">Reset progress</h2>
          </div>
          <div className="dialog-body">
            <p>
              Start <b>{deck.name}</b> over? Every card goes back to new and the missed list is cleared. Your flags, notes and answer fixes stay. This cannot be undone.
            </p>
            <div className="dialog-actions">
              <button
                className="btn btn-danger"
                onClick={() => {
                  resetProgress(deck.id);
                  setSaved(read());
                  setResetting(false);
                }}
              >
                Reset
              </button>
              <button className="btn btn-line" data-focus onClick={() => setResetting(false)}>
                Keep
              </button>
            </div>
          </div>
        </section>
      </Dialog>
      <Dialog open={renaming} onClose={() => setRenaming(false)} label="Edit deck">
        <section className="label">
          <div className="band band-ink" style={{ background: DECK_COLORS[color] }}>
            <h2 className="band-state">Edit deck</h2>
          </div>
          <form
            className="dialog-body"
            onSubmit={(e) => {
              e.preventDefault();
              if (!name.trim()) return;
              onEdit(name.trim(), color === "Black" ? undefined : color, (newFolder ?? folder).trim() || undefined);
              setRenaming(false);
            }}
          >
            <label className="field">
              Deck name
              <input type="text" value={name} maxLength={60} data-focus onChange={(e) => setName(e.target.value)} />
            </label>
            <label className="field">
              Folder
              <select value={newFolder === null ? `in:${folder}` : "new"} onChange={(e) => (e.target.value === "new" ? setNewFolder("") : (setNewFolder(null), setFolder(e.target.value.slice(3))))}>
                <option value="in:">None</option>
                {folders.map((f) => (
                  <option key={f} value={`in:${f}`}>
                    {f}
                  </option>
                ))}
                <option value="new">New folder…</option>
              </select>
            </label>
            {newFolder !== null && (
              <label className="field">
                New folder name
                <input type="text" value={newFolder} maxLength={40} autoFocus onChange={(e) => setNewFolder(e.target.value)} />
              </label>
            )}
            <fieldset>
              <legend>Color</legend>
              <div className="swatches">
                {Object.entries(DECK_COLORS).map(([key, hex]) => (
                  <input key={key} type="radio" name="deck-color" aria-label={key} title={key} checked={color === key} onChange={() => setColor(key)} style={{ backgroundColor: hex }} />
                ))}
              </div>
            </fieldset>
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
