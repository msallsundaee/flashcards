"use client";

import "./browse.css";
import { useState } from "react";
import type { Card, Deck } from "@/lib/apkg";
import { matches, plain, present, type Edit } from "@/lib/cards";
import { loadEdits, loadProgress, saveEdits } from "@/lib/store";
import { CardTools, Face, bandOf } from "../card/card";
import { CardForm } from "../card/card-form";
import { Editor } from "../card/editor";
import { Dialog } from "../ui/dialog";

/** Every card of a deck in order, narrowed by words. Looking a card up never touches its schedule. */
export default function Browse({ deck, onExit, onCards }: { deck: Deck; onExit: () => void; onCards: (change: (cards: Card[]) => Card[]) => Promise<Deck> }) {
  const list = (cards: Card[]) => {
    const progress = loadProgress(deck.id);
    return cards.map((card, i) => {
      const quiz = card.quiz;
      const parts = quiz ? [quiz.prompt, ...quiz.options.map((o) => o.html), quiz.extra, quiz.source] : [card.front, card.back];
      return { card, n: i + 1, title: plain(quiz?.prompt ?? card.front), text: plain(parts.join(" ")).toLowerCase(), band: bandOf(progress[card.id]) };
    });
  };
  const [rows, setRows] = useState(() => list(deck.cards));
  const [edits, setEdits] = useState(() => loadEdits(deck.id));
  const [query, setQuery] = useState("");
  // The open card stays set while its pop-up closes, so the pop-up does not empty on the way out.
  const [at, setAt] = useState(0);
  const [showing, setShowing] = useState<"card" | "editor" | "delete" | null>(null);

  const found = rows.filter((r) => matches(`${r.text} ${edits[r.card.id]?.note?.toLowerCase() ?? ""}`, query));
  // Typing a card's number puts that card first.
  const jump = rows[Number(query) - 1];
  const hits = jump ? [jump, ...found.filter((r) => r !== jump)] : found;
  // Deleting the last card leaves nothing at its place.
  const open: (typeof rows)[number] | undefined = rows[at];
  const edit = open && edits[open.card.id];

  function save(next: Edit) {
    if (!open) return;
    const all = { ...edits, [open.card.id]: next };
    saveEdits(deck.id, all);
    setEdits(all);
  }
  async function saveCards(change: (cards: Card[]) => Card[]) {
    setRows(list((await onCards(change)).cards));
  }

  return (
    <main className="dp">
      <header className="study-head browse-head">
        <button className="icon-btn" onClick={onExit} aria-label="Back">
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M12 4l-6 6 6 6" />
          </svg>
        </button>
        <div className="study-title">
          <h1>{deck.name}</h1>
          <p className="study-counts" role="status">
            {query.trim() ? `${hits.length} of ${rows.length} cards` : `${rows.length} ${rows.length === 1 ? "card" : "cards"}`}
          </p>
        </div>
        <input type="search" enterKeyHint="search" autoComplete="off" aria-label="Search cards" placeholder="Search a word or card number" value={query} onChange={(e) => setQuery(e.target.value)} />
      </header>

      {hits.length > 0 ? (
        <section className="label browse-list">
          <ol>
            {hits.map((r) => (
              <li key={r.card.id}>
                <button
                  onClick={() => {
                    setAt(r.n - 1);
                    setShowing("card");
                  }}
                >
                  <b>{String(r.n).padStart(3, "0")}</b>
                  <span className="dp-q">{r.title}</span>
                  <span className="browse-state" data-state={r.band.tone}>
                    {edits[r.card.id]?.flag ? "Flagged" : r.band.label}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </section>
      ) : (
        <p className="browse-none">{query.trim() ? <>No card has &ldquo;{query.trim()}&rdquo; in it. Try fewer or shorter words.</> : "No cards yet."}</p>
      )}

      {open && (
        <Dialog open={showing !== null} onClose={() => setShowing(null)} label={`Card ${open.n}`} keep={showing === "editor"}>
          {showing === "delete" ? (
            <section className="label">
              <div className="band band-ink">
                <h2 className="band-state">Delete card</h2>
              </div>
              <div className="dialog-body">
                <p>Delete card {open.n}? This cannot be undone.</p>
                <div className="dialog-actions">
                  <button
                    className="btn btn-danger"
                    onClick={async () => {
                      await saveCards((cards) => cards.filter((c) => c.id !== open.card.id));
                      setShowing(null);
                    }}
                  >
                    Delete
                  </button>
                  <button className="btn btn-line" data-focus onClick={() => setShowing("card")}>
                    Keep
                  </button>
                </div>
              </div>
            </section>
          ) : showing === "editor" && open.card.own ? (
            <CardForm
              card={open.card}
              onSave={async (card) => {
                await saveCards((cards) => cards.map((c) => (c.id === card.id ? card : c)));
                // The letters may have moved, so an old answer fix no longer points at the right one.
                if (edit?.answers) save({ ...edit, answers: undefined });
                setShowing("card");
              }}
              onClose={() => setShowing("card")}
              onDelete={() => setShowing("delete")}
            />
          ) : showing === "editor" ? (
            <Editor
              card={open.card}
              n={open.n}
              edit={edit}
              onSave={(e) => {
                save(e);
                setShowing("card");
              }}
              onCancel={() => setShowing("card")}
            />
          ) : (
            // Focus lands on the card itself: on the Done button it would open scrolled to the end of a long card.
            <div className="label browse-card" data-focus tabIndex={-1}>
              <Face
                card={open.card}
                quiz={open.card.quiz && present(open.card.quiz, edit, open.card.quiz.options.map((o) => o.key))}
                band={open.band}
                n={open.n}
                total={rows.length}
                source={open.card.quiz?.source || deck.name}
                edit={edit}
                revealed
                tools={<CardTools edit={edit} onFlag={() => save({ ...edit, flag: !edit?.flag })} onEdit={() => setShowing("editor")} />}
              />
              <button className="btn btn-ink" onClick={() => setShowing(null)}>
                Done
              </button>
            </div>
          )}
        </Dialog>
      )}
    </main>
  );
}
