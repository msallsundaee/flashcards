"use client";

import "./swipe.css";
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import type { Card, Deck } from "@/lib/apkg";
import { addMiss, optionOrder, present, shuffled, type Edit } from "@/lib/cards";
import { RATINGS, intervalLabel, nextState, pickNext, type CardState, type Rating } from "@/lib/srs";
import { loadEdits, loadMisses, loadProgress, loadSettings, newToday, saveEdits, saveMisses, saveNewToday, saveProgress, studyAllToday, allowMore } from "@/lib/store";
import { swipeOutcome } from "@/lib/swipe";
import { CardTools, Dialog, Editor, Face, dense, typing, type Band } from "./card";

type Kind = "new" | "learning" | "review";
const KIND_LABEL: Record<Kind, string> = { new: "New", learning: "Learning", review: "Review" };
const RATING_LABEL: Record<Rating, string> = { again: "Again", hard: "Hard", good: "Good", easy: "Easy" };
/** localStorage key counting the answers that showed the swipe hint; at HINT_TIMES it stops. */
const HINT = "swipe-hint";
const HINT_TIMES = 3;
const kindOf = (s: CardState | undefined): Kind => (!s ? "new" : s.ivl === 0 ? "learning" : "review");
export const bandOf = (s: CardState | undefined): Band => ({ tone: kindOf(s), label: KIND_LABEL[kindOf(s)] });

export default function Study({ deck, limit, onExit }: { deck: Deck; limit?: number; onExit: () => void }) {
  const [settings] = useState(loadSettings);
  // A short session stops after this many answers; "Keep going" lifts it.
  const [cap, setCap] = useState(limit);
  // With "shuffle new cards" on, new cards arrive in a random order for this session.
  const [ids] = useState(() => (settings.shuffleNew ? shuffled(deck.cards.map((c) => c.id)) : deck.cards.map((c) => c.id)));
  const allowance = (day: { seen: number; extra: number }) => settings.newPerDay + day.extra - day.seen;
  const [session, setSession] = useState(() => {
    const progress = loadProgress(deck.id);
    const day = newToday(deck.id);
    return { progress, day, date: new Date().toDateString(), done: 0, misses: loadMisses(deck.id), ...pickNext(ids, progress, Date.now(), allowance(day)) };
  });
  // The state before the last rating, so one rating can be taken back.
  const [undo, setUndo] = useState<typeof session | null>(null);
  const [edits, setEdits] = useState(() => loadEdits(deck.id));
  const [leaving, setLeaving] = useState<{ card: Card; band: Band; n: number; order: string[]; picked: string | null; dx?: number } | null>(null);
  const { progress, done, counts, misses } = session;
  const index = deck.cards.findIndex((c) => c.id === session.id);
  const card = deck.cards[index];
  const state = card && progress[card.id];
  const unseen = ids.filter((id) => !progress[id]).length;
  const waiting = counts.fresh + counts.learning + counts.due;
  const capped = cap !== undefined && done >= cap && waiting > 0;
  const left = cap === undefined ? waiting : Math.min(waiting, Math.max(0, cap - done));
  const more = Math.min(settings.newPerDay || 20, unseen);

  function persist(s: typeof session) {
    saveProgress(deck.id, s.progress);
    saveNewToday(deck.id, s.day);
    saveMisses(deck.id, s.misses);
  }

  function rate(rating: Rating, picked: string | null, wrongPick: boolean, order: string[], dx?: number) {
    if (!card) return;
    const now = Date.now();
    // Past midnight the new-card count starts again, instead of carrying yesterday's into today.
    const date = new Date(now).toDateString();
    const day = date === session.date ? session.day : newToday(deck.id);
    const nextProgress = { ...progress, [card.id]: nextState(state, rating, now) };
    const nextDay = state ? day : { ...day, seen: day.seen + 1 };
    const next = {
      progress: nextProgress,
      day: nextDay,
      date,
      done: done + 1,
      misses: wrongPick || rating === "again" ? addMiss(misses, card.id, now) : misses,
      ...pickNext(ids, nextProgress, now, allowance(nextDay)),
    };
    persist(next);
    setUndo(session);
    setLeaving({ card, band: bandOf(state), n: index + 1, order, picked, dx });
    setSession(next);
  }

  function undoLast() {
    if (!undo) return;
    persist(undo);
    setSession(undo);
    setUndo(null);
    setLeaving(null);
  }

  function studyMore() {
    const nextDay = allowMore(deck.id, more, settings);
    setSession({ ...session, day: nextDay, ...pickNext(ids, progress, Date.now(), allowance(nextDay)) });
  }

  function studyAll() {
    const nextDay = studyAllToday(deck);
    setSession({ ...session, day: nextDay, ...pickNext(ids, progress, Date.now(), allowance(nextDay)) });
  }

  function setEdit(id: string, edit: Edit) {
    const next = { ...edits, [id]: edit };
    saveEdits(deck.id, next);
    setEdits(next);
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (typing(e) || e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === "Escape") onExit();
      if (e.key.toLowerCase() === "u") undoLast();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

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
          <p className="study-counts">
            <span data-state="new">
              <b>{counts.fresh}</b> new
            </span>
            <span data-state="learning">
              <b>{counts.learning}</b> learning
            </span>
            <span data-state="review">
              <b>{counts.due}</b> due
            </span>
          </p>
        </div>
        <button className="icon-btn head-end" onClick={undoLast} disabled={!undo} aria-label="Undo last rating" title="Undo last rating (U)">
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M7 4L3 8l4 4M3 8h8.5a4.5 4.5 0 010 9H8" />
          </svg>
        </button>
      </header>

      {/* One tick per card in today's session: done, current, still to come. */}
      <div className="ticks" data-dense={dense(done + left)} role="progressbar" aria-label="Session progress" aria-valuemin={0} aria-valuemax={done + left} aria-valuenow={done}>
        {Array.from({ length: done + left }, (_, i) => (
          <i key={i} data-at={i < done ? "done" : i === done ? "now" : undefined} data-state={i === done && card ? kindOf(state) : undefined} />
        ))}
      </div>

      <div className="stack">
        {card && !capped ? (
          <CardView
            key={`${card.id}:${state?.reps ?? 0}`}
            card={card}
            band={bandOf(state)}
            n={index + 1}
            total={deck.cards.length}
            deckName={deck.name}
            state={state}
            edit={edits[card.id]}
            shuffle={settings.shuffleOptions}
            last={left <= 1}
            onRate={rate}
            onEdit={(e) => setEdit(card.id, e)}
          />
        ) : (
          <section className="label card">
            <div className="band band-ink">
              <h2 className="band-state">{capped ? "Session done" : "Done for today"}</h2>
            </div>
            <div className="card-body done">
              <p className="prompt">
                {done > 0 ? `You went through ${done} ${done === 1 ? "card" : "cards"}.` : "Nothing is due in this deck right now."}{" "}
                {capped ? `${waiting} more ${waiting === 1 ? "is" : "are"} waiting whenever you want ${waiting === 1 ? "it" : "them"}.` : "The rest come back when they are due."}
              </p>
              <div className="done-actions">
                {capped && (
                  <button className="btn btn-ink" onClick={() => setCap(undefined)}>
                    Keep going
                  </button>
                )}
                {!capped && more > 0 && (
                  <button className="btn btn-ink" onClick={studyMore}>
                    Study {more} more new {more === 1 ? "card" : "cards"}
                  </button>
                )}
                {!capped && unseen > more && (
                  <button className="btn btn-line" onClick={studyAll}>
                    Study all {unseen} new cards
                  </button>
                )}
                <button className="btn btn-line" onClick={onExit}>
                  Back
                </button>
              </div>
            </div>
            <div className="lot">
              <span>{deck.name}</span>
              <span>{unseen > 0 ? `${unseen} not started` : "Every card started"}</span>
            </div>
          </section>
        )}
        {leaving && (
          <div
            key={done}
            className="leaving"
            aria-hidden="true"
            data-out={leaving.dx === undefined ? undefined : leaving.dx > 0 ? "good" : "again"}
            style={{ "--dx": leaving.dx } as CSSProperties}
            onAnimationEnd={() => setLeaving(null)}
          >
            <Face
              card={leaving.card}
              quiz={leaving.card.quiz && present(leaving.card.quiz, edits[leaving.card.id], leaving.order)}
              band={leaving.band}
              n={leaving.n}
              total={deck.cards.length}
              source={leaving.card.quiz?.source || deck.name}
              picked={leaving.picked}
              edit={edits[leaving.card.id]}
              revealed
            />
          </div>
        )}
      </div>
    </main>
  );
}

function CardView(props: {
  card: Card;
  band: Band;
  n: number;
  total: number;
  deckName: string;
  state: CardState | undefined;
  edit: Edit | undefined;
  shuffle: boolean;
  last: boolean;
  onRate: (r: Rating, picked: string | null, wrongPick: boolean, order: string[], dx?: number) => void;
  onEdit: (e: Edit) => void;
}) {
  const { card, state, edit, onRate, onEdit } = props;
  const [order] = useState(() => (card.quiz ? optionOrder(card.quiz, props.shuffle) : []));
  const quiz = card.quiz && present(card.quiz, edit, order);
  const [picked, setPicked] = useState<string | null>(null);
  const [shown, setShown] = useState(false);
  const [editing, setEditing] = useState(false);
  const revealed = shown || picked !== null;
  // Interval labels are fixed at the moment the answer is revealed.
  const [labels, setLabels] = useState<Record<Rating, string> | null>(null);
  const wrongPick = !!quiz && picked !== null && !quiz.answers.includes(picked);

  const [hint, setHint] = useState(false);
  const swipe = useRef<{ id: number; x: number; y: number; on: boolean; lastX: number; lastT: number; v: number } | null>(null);

  function reveal(pick: string | null) {
    const now = Date.now();
    const hinted = Number(localStorage.getItem(HINT)) || 0;
    if (hinted < HINT_TIMES && matchMedia("(pointer: coarse)").matches) {
      setHint(true);
      localStorage.setItem(HINT, String(hinted + 1));
    }
    setLabels(Object.fromEntries(RATINGS.map((r) => [r, intervalLabel(state, r, now)])) as Record<Rating, string>);
    if (pick) setPicked(pick);
    else setShown(true);
  }

  // The drag is written straight to the DOM: a render per move would rebuild the card's HTML under the finger.
  function swipeStart(e: PointerEvent<HTMLElement>) {
    // The first 24px belong to the phone's own back gesture. Answered options no longer do anything, so a swipe may start on one.
    if (!revealed || !e.isPrimary || e.pointerType === "mouse" || e.clientX < 24) return;
    if ((e.target as Element).closest('a, input, button:not([aria-disabled="true"])')) return;
    swipe.current = { id: e.pointerId, x: e.clientX, y: e.clientY, on: false, lastX: e.clientX, lastT: e.timeStamp, v: 0 };
  }

  function swipeMove(e: PointerEvent<HTMLElement>) {
    const s = swipe.current;
    if (!s || e.pointerId !== s.id) return;
    const sheet = e.currentTarget;
    if (!s.on) {
      const across = Math.abs(e.clientX - s.x);
      const down = Math.abs(e.clientY - s.y);
      if (Math.max(across, down) < 10) return;
      if (across < down * 1.5) {
        swipe.current = null;
        return;
      }
      s.on = true;
      s.x = e.clientX;
      sheet.setPointerCapture(e.pointerId);
      sheet.dataset.drag = "";
    }
    s.v = 0.4 * s.v + (0.6 * (e.clientX - s.lastX)) / Math.max(1, e.timeStamp - s.lastT);
    s.lastX = e.clientX;
    s.lastT = e.timeStamp;
    const dx = e.clientX - s.x;
    sheet.style.setProperty("--dx", String(dx));
    const out = swipeOutcome(dx, 0, sheet.offsetWidth);
    if (out) sheet.dataset.out = out;
    else delete sheet.dataset.out;
  }

  function swipeEnd(e: PointerEvent<HTMLElement>) {
    const s = swipe.current;
    if (!s || e.pointerId !== s.id) return;
    swipe.current = null;
    if (!s.on) return;
    const sheet = e.currentTarget;
    const dx = s.lastX - s.x;
    // A finger that stopped before lifting is not flicking.
    const out = e.type === "pointerup" ? swipeOutcome(dx, e.timeStamp - s.lastT > 80 ? 0 : s.v, sheet.offsetWidth) : null;
    if (out) {
      localStorage.setItem(HINT, String(HINT_TIMES));
      onRate(out, picked, wrongPick, order, dx);
      return;
    }
    delete sheet.dataset.drag;
    delete sheet.dataset.out;
    sheet.style.removeProperty("--dx");
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (editing || typing(e) || e.metaKey || e.ctrlKey || e.altKey) return;
      const key = e.key.toLowerCase();
      if (!revealed) {
        if (quiz?.options.some((o) => o.key === key)) reveal(key);
        else if (!quiz && (key === " " || key === "enter") && !(e.target instanceof HTMLElement && e.target.closest("button"))) {
          e.preventDefault();
          reveal(null);
        }
      } else if (["1", "2", "3", "4"].includes(key)) onRate(RATINGS[Number(key) - 1], picked, wrongPick, order);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });


  return (
    <>
      <div
        className="sheet"
        data-last={props.last || undefined}
        data-swipe={revealed || undefined}
        onPointerDown={swipeStart}
        onPointerMove={swipeMove}
        onPointerUp={swipeEnd}
        onPointerCancel={swipeEnd}
      >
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
          onPick={reveal}
          tools={<CardTools edit={edit} onFlag={() => onEdit({ ...edit, flag: !edit?.flag })} onEdit={() => setEditing(true)} />}
        />
      </div>
      <p className="sr-only" role="status">
        {revealed && quiz ? (wrongPick ? `Not quite. The answer is ${quiz.answers.join(" or ").toUpperCase()}.` : "Correct.") : ""}
      </p>
      <div className="dock">
        {hint && <p className="swipe-hint">Swipe right for Good, left for Again.</p>}
        {revealed && labels ? (
          <div className="ratings">
            {RATINGS.map((r, i) => (
              <button key={r} className="rating" data-rating={r} onClick={() => onRate(r, picked, wrongPick, order)}>
                <span>{RATING_LABEL[r]}</span>
                <em>{labels[r]}</em>
                <kbd>{i + 1}</kbd>
              </button>
            ))}
          </div>
        ) : quiz ? (
          <AnswerHint />
        ) : (
          <button className="btn btn-label" onClick={() => reveal(null)}>
            Show answer <kbd>Space</kbd>
          </button>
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

export function AnswerHint() {
  return (
    <p className="dock-hint">
      <span className="touch-only">Tap the answer</span>
      <span className="keys-only">Click the answer, or press its letter</span>
    </p>
  );
}
