"use client";

import "./drill.css";
import { useEffect, useState, type ReactNode } from "react";
import type { Card, Deck } from "@/lib/apkg";
import { addMiss, missedToday, mostMissed, optionOrder, present, type Edit } from "@/lib/cards";
import { loadEdits, loadMisses, loadSettings, saveEdits, saveMisses } from "@/lib/store";
import { CardTools, Dialog, Editor, Face, dense, typing, type Band } from "./card";
import { AnswerHint } from "./study";

// Going back over missed or flagged cards. It never touches the review schedule; wrong answers still count as misses.
type Props = { deck: Deck; params: URLSearchParams; onExit: () => void };

const plainKey = (e: KeyboardEvent) => !typing(e) && !e.metaKey && !e.ctrlKey && !e.altKey;
// Space and Enter stay with a focused control (Back, Flag, Edit) unless it is an option or a dock button.
const onOtherControl = (e: KeyboardEvent) => e.target instanceof HTMLElement && !!e.target.closest("button, a") && !e.target.closest(".option, .dock");
const ordersFor = (cards: Card[]) => {
  const shuffle = loadSettings().shuffleOptions;
  return Object.fromEntries(cards.filter((c) => c.quiz).map((c) => [c.id, optionOrder(c.quiz!, shuffle)]));
};
const recordMisses = (deckId: string, ids: string[]) => {
  const now = Date.now();
  saveMisses(deckId, ids.reduce((m, id) => addMiss(m, id, now), loadMisses(deckId)));
};
function useEdits(deckId: string) {
  const [edits, setEdits] = useState(() => loadEdits(deckId));
  const setEdit = (id: string, edit: Edit) => {
    const next = { ...edits, [id]: edit };
    saveEdits(deckId, next);
    setEdits(next);
  };
  return [edits, setEdit] as const;
}

export default function Drill(props: Props) {
  const { onExit } = props;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && plainKey(e)) onExit();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onExit]);
  return <Review {...props} />;
}

function Shell({ deck, onExit, counts, children }: { deck: Deck; onExit: () => void; counts: ReactNode; children: ReactNode }) {
  return (
    <main className="study">
      <header className="study-head">
        <button className="icon-btn" onClick={onExit} aria-label="Back">
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M12 4l-6 6 6 6" />
          </svg>
        </button>
        <div className="study-title">
          <h1>{deck.name}</h1>
          <p className="study-counts">{counts}</p>
        </div>
      </header>
      {children}
    </main>
  );
}

function Nothing({ deck, title, onExit }: { deck: Deck; title: string; onExit: () => void }) {
  return (
    <Shell deck={deck} onExit={onExit} counts={<span>{title}</span>}>
      <div className="stack">
        <section className="label card">
          <div className="band band-ink">
            <h2 className="band-state">{title}</h2>
          </div>
          <div className="card-body done">
            <p className="prompt">Nothing to review here.</p>
            <div className="done-actions">
              <button className="btn btn-line" onClick={onExit}>
                Back
              </button>
            </div>
          </div>
        </section>
      </div>
    </Shell>
  );
}

/* ---------- Review ---------- */

function reviewCards(deck: Deck, params: URLSearchParams): Card[] {
  const ids = deck.cards.map((c) => c.id);
  const set = params.get("set");
  let picked: string[];
  if (set === "missed-today") picked = missedToday(loadMisses(deck.id), ids, Date.now());
  else if (set === "most-missed") picked = mostMissed(loadMisses(deck.id), ids, 10);
  else if (set === "flagged") {
    const edits = loadEdits(deck.id);
    picked = ids.filter((id) => edits[id]?.flag);
  } else picked = [];
  const byId = new Map(deck.cards.map((c) => [c.id, c]));
  return picked.map((id) => byId.get(id)!);
}

function Review({ deck, params, onExit }: Props) {
  const set = params.get("set");
  const label = set === "flagged" ? "Flagged" : "Missed";
  const [round, setRound] = useState(() => ({ n: 0, cards: reviewCards(deck, params) }));
  if (!round.cards.length) return <Nothing deck={deck} title={label} onExit={onExit} />;
  return <ReviewRun key={round.n} deck={deck} cards={round.cards} label={label} onExit={onExit} onAgain={(cards) => setRound({ n: round.n + 1, cards })} />;
}

function ReviewRun({ deck, cards, label, onExit, onAgain }: { deck: Deck; cards: Card[]; label: string; onExit: () => void; onAgain: (cards: Card[]) => void }) {
  const [orders] = useState(() => ordersFor(cards));
  const [edits, setEdit] = useEdits(deck.id);
  const [at, setAt] = useState(0);
  const [right, setRight] = useState(0);
  const [missed, setMissed] = useState<Card[]>([]);
  const card = cards[at];

  function next(wasRight: boolean) {
    if (wasRight) setRight(right + 1);
    else setMissed([...missed, card]);
    setAt(at + 1);
  }

  return (
    <Shell deck={deck} onExit={onExit} counts={<span>{`${Math.min(at + 1, cards.length)} of ${cards.length} · ${right} right`}</span>}>
      <div className="ticks" data-dense={dense(cards.length)} role="progressbar" aria-label="Review progress" aria-valuemin={0} aria-valuemax={cards.length} aria-valuenow={at}>
        {cards.map((c, i) => (
          <i key={i} data-at={i < at ? "done" : i === at ? "now" : undefined} />
        ))}
      </div>
      <div className="stack">
        {card ? (
          <ReviewCard
            key={at}
            card={card}
            band={{ tone: "ink", label }}
            n={deck.cards.indexOf(card) + 1}
            total={deck.cards.length}
            deckName={deck.name}
            order={orders[card.id] ?? []}
            edit={edits[card.id]}
            last={at === cards.length - 1}
            onEdit={(e) => setEdit(card.id, e)}
            onMiss={() => recordMisses(deck.id, [card.id])}
            onNext={next}
          />
        ) : (
          <section className="label card">
            <div className="band band-ink">
              <h2 className="band-state">Review finished</h2>
            </div>
            <div className="card-body done">
              <p className="drill-score">
                {right} <small>of {cards.length} right</small>
              </p>
              <div className="done-actions">
                {missed.length > 0 && (
                  <button className="btn btn-ink" onClick={() => onAgain(missed)}>
                    Go again with the {missed.length} you missed
                  </button>
                )}
                <button className="btn btn-line" onClick={onExit}>
                  Back
                </button>
              </div>
            </div>
            <div className="lot">
              <span>{deck.name}</span>
              <span>{label}</span>
            </div>
          </section>
        )}
      </div>
    </Shell>
  );
}

function ReviewCard(props: {
  card: Card;
  band: Band;
  n: number;
  total: number;
  deckName: string;
  order: string[];
  edit: Edit | undefined;
  last: boolean;
  onEdit: (e: Edit) => void;
  onMiss: () => void;
  onNext: (wasRight: boolean) => void;
}) {
  const { card, edit, onEdit, onMiss, onNext } = props;
  const quiz = card.quiz && present(card.quiz, edit, props.order);
  const [picked, setPicked] = useState<string | null>(null);
  const [shown, setShown] = useState(false);
  const [editing, setEditing] = useState(false);
  const revealed = shown || picked !== null;
  const wrong = !!quiz && picked !== null && !quiz.answers.includes(picked);

  function pick(key: string) {
    if (revealed || !quiz) return;
    setPicked(key);
    if (!quiz.answers.includes(key)) onMiss();
  }
  function missedIt() {
    onMiss();
    onNext(false);
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (editing || !plainKey(e)) return;
      const key = e.key.toLowerCase();
      const go = (key === " " || key === "enter") && !onOtherControl(e);
      if (!revealed) {
        if (quiz?.options.some((o) => o.key === key)) pick(key);
        else if (!quiz && go) {
          e.preventDefault();
          setShown(true);
        }
      } else if (quiz) {
        if (go) {
          e.preventDefault();
          onNext(!wrong);
        }
      } else if (key === "1") missedIt();
      else if (key === "2") onNext(true);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  return (
    <>
      <div className="sheet" data-last={props.last || undefined}>
        <Face
          card={card}
          quiz={quiz}
          band={props.band}
          n={props.n}
          total={props.total}
          source={quiz?.source || props.deckName}
          picked={picked}
          revealed={revealed}
          edit={edit}
          onPick={pick}
          tools={<CardTools edit={edit} onFlag={() => onEdit({ ...edit, flag: !edit?.flag })} onEdit={() => setEditing(true)} />}
        />
      </div>
      <p className="sr-only" role="status">
        {revealed && quiz ? (wrong ? `Not quite. The answer is ${quiz.answers.join(" or ").toUpperCase()}.` : "Correct.") : ""}
      </p>
      <div className="dock">
        {!revealed ? (
          quiz ? (
            <AnswerHint />
          ) : (
            <button className="btn btn-label" onClick={() => setShown(true)}>
              Show answer <kbd>Space</kbd>
            </button>
          )
        ) : quiz ? (
          <button className="btn btn-label" onClick={() => onNext(!wrong)}>
            {props.last ? "Finish" : "Next"} <kbd>Space</kbd>
          </button>
        ) : (
          <div className="drill-pair">
            <button className="btn btn-shell" onClick={missedIt}>
              Missed it <kbd>1</kbd>
            </button>
            <button className="btn btn-label" onClick={() => onNext(true)}>
              Got it <kbd>2</kbd>
            </button>
          </div>
        )}
      </div>
      <Dialog open={editing} onClose={() => setEditing(false)} label={`Edit card ${props.n}`}>
        <Editor
          card={card}
          n={props.n}
          edit={edit}
          onCancel={() => setEditing(false)}
          onSave={(e) => {
            onEdit(e);
            setEditing(false);
          }}
        />
      </Dialog>
    </>
  );
}
