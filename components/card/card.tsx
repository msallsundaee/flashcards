"use client";

import type { ReactNode } from "react";
import type { Card } from "@/lib/apkg";
import type { Edit, Quiz } from "@/lib/cards";
import type { CardState } from "@/lib/srs";

export type Band = { tone: "new" | "learning" | "review" | "ink"; label: string };

/** A long session is hundreds of ticks: close the gaps so the row still fits a phone. */
export const dense = (n: number) => (n > 150 ? "2" : n > 60 ? "1" : undefined);

/** True when a key press belongs to a form field, so study shortcuts must leave it alone. */
export const typing = (e: KeyboardEvent) => (e.target instanceof HTMLElement && !!e.target.closest("input, textarea, select")) || !!document.querySelector('[role="dialog"]');

type FaceProps = {
  card: Card;
  /** The quiz as shown (answer fix applied, options possibly shuffled); undefined for flip cards. */
  quiz: Quiz | undefined;
  band: Band;
  n: number;
  total: number;
  source: string;
  picked?: string | null;
  revealed: boolean;
  edit?: Edit;
  onPick?: (key: string) => void;
  tools?: ReactNode;
};

export function Face({ card, quiz, band, n, total, source, picked = null, revealed, edit, onPick, tools }: FaceProps) {
  const note = revealed && edit?.note ? <p className="note">Your note: {edit.note}</p> : null;
  return (
    <article className="label card" data-state={band.tone === "ink" ? undefined : band.tone}>
      <div className={band.tone === "ink" ? "band band-ink" : "band"}>
        <span className="band-state">
          {band.label}
          {edit?.flag && band.label !== "Flagged" ? " · Flagged" : ""}
        </span>
        <span className="band-no">
          {String(n).padStart(3, "0")} <small>/ {total}</small>
        </span>
      </div>
      <div className="card-body">
        {quiz ? (
          <>
            <div className="prompt" dangerouslySetInnerHTML={{ __html: quiz.prompt }} />
            <ol className="options">
              {quiz.options.map((o) => {
                const result = !revealed ? undefined : quiz.answers.includes(o.key) ? "right" : o.key === picked ? "wrong" : undefined;
                return (
                  <li key={o.key}>
                    {/* aria-disabled, not disabled: the option just pressed keeps keyboard focus. */}
                    <button className="option" data-result={result} aria-disabled={revealed || undefined} onClick={() => !revealed && onPick?.(o.key)}>
                      <b>{o.key}</b>
                      <span dangerouslySetInnerHTML={{ __html: o.html }} />
                    </button>
                  </li>
                );
              })}
            </ol>
            {revealed && (quiz.extra || note) && (
              <div className="answer">
                <div dangerouslySetInnerHTML={{ __html: quiz.extra }} />
                {note}
              </div>
            )}
          </>
        ) : (
          <>
            <div className="prompt" dangerouslySetInnerHTML={{ __html: card.front }} />
            {revealed && (
              <div className="answer">
                <div className="back" dangerouslySetInnerHTML={{ __html: card.back }} />
                {note}
              </div>
            )}
          </>
        )}
      </div>
      <div className="lot">
        <span>
          {source}
          {revealed && quiz ? ` · Answer ${quiz.answers.join(" or ")}${edit?.answers?.length ? " (your fix)" : ""}` : ""}
        </span>
        {tools && <span className="lot-actions">{tools}</span>}
      </div>
    </article>
  );
}

/** Flag and Edit links for the card's lot line. */
export function CardTools({ edit, onFlag, onEdit }: { edit: Edit | undefined; onFlag: () => void; onEdit: () => void }) {
  return (
    <>
      <button className="link" aria-pressed={!!edit?.flag} onClick={onFlag}>
        {edit?.flag ? "Unflag" : "Flag"}
      </button>
      <button className="link" onClick={onEdit}>
        Edit
      </button>
    </>
  );
}

type Kind = "new" | "learning" | "review";
const KIND_LABEL: Record<Kind, string> = { new: "New", learning: "Learning", review: "Review" };
export const kindOf = (s: CardState | undefined): Kind => (!s ? "new" : s.ivl === 0 ? "learning" : "review");
export const bandOf = (s: CardState | undefined): Band => ({ tone: kindOf(s), label: KIND_LABEL[kindOf(s)] });

export function AnswerHint() {
  return (
    <p className="dock-hint">
      <span className="touch-only">Tap the answer</span>
      <span className="keys-only">Click the answer, or press its letter</span>
    </p>
  );
}
