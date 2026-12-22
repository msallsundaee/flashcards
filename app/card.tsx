"use client";

import { useRef, useState, type ReactNode } from "react";
import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import type { Card } from "@/lib/apkg";
import { plain, type Edit, type Quiz } from "@/lib/cards";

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

/** Inline editor: correct the answer of a multiple-choice card and keep a note on any card. */
/** A pop-up over the page. Base UI's modal dialog brings Escape, outside-press dismissal, the focus trap, scroll lock and focus return. */
export function Dialog({ open, onClose, label, keep, children }: { open: boolean; onClose: () => void; label: string; /** Holds typed text: a stray tap outside must not close it. */ keep?: boolean; children: ReactNode }) {
  const popup = useRef<HTMLDivElement>(null);
  return (
    <BaseDialog.Root open={open} disablePointerDismissal={keep} onOpenChange={(next) => !next && onClose()}>
      {/* The portal mounts on open and unmounts after the exit transition, so the content's state resets each time. */}
      <BaseDialog.Portal>
        <BaseDialog.Backdrop className="dialog-backdrop" />
        <BaseDialog.Popup ref={popup} className="dialog" aria-label={label} initialFocus={() => popup.current?.querySelector<HTMLElement>("[data-focus]") ?? true}>
          {children}
        </BaseDialog.Popup>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
}

export function Editor({ card, n, edit, onSave, onCancel }: { card: Card; n: number; edit: Edit | undefined; onSave: (e: Edit) => void; onCancel: () => void }) {
  const quiz = card.quiz;
  const [answers, setAnswers] = useState<string[]>(edit?.answers?.length ? edit.answers : (quiz?.answers ?? []));
  const [note, setNote] = useState(edit?.note ?? "");
  const changed = !!quiz && [...answers].sort().join() !== [...quiz.answers].sort().join();
  const invalid = !!quiz && answers.length === 0;

  return (
    <section className="label editor">
      <div className="band band-ink">
        <h2 className="band-state">Edit card {n}</h2>
      </div>
      <form
        className="dialog-body"
        onSubmit={(e) => {
          e.preventDefault();
          if (!invalid) onSave({ flag: edit?.flag, note: note.trim() || undefined, answers: changed ? answers : undefined });
        }}
      >
        <p className="editor-q">{plain(quiz?.prompt ?? card.front)}</p>
        {quiz && (
          <fieldset>
            <legend>Correct answer</legend>
            {quiz.options.map((o) => (
              <label key={o.key} className="check">
                <input type="checkbox" checked={answers.includes(o.key)} onChange={(e) => setAnswers(e.target.checked ? [...answers, o.key] : answers.filter((a) => a !== o.key))} />
                <b>{o.key}</b>
                <span dangerouslySetInnerHTML={{ __html: o.html }} />
              </label>
            ))}
            {invalid && (
              <p className="field-error" role="alert">
                Tick at least one answer.
              </p>
            )}
          </fieldset>
        )}
        <label className="field">
          Your note (shown after you answer)
          <textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} />
        </label>
        <div className="dialog-actions">
          <button className="btn btn-ink" type="submit" disabled={invalid}>
            Save
          </button>
          <button className="btn btn-line" type="button" onClick={onCancel}>
            Cancel
          </button>
        </div>
        {(edit?.answers?.length || edit?.note) && (
          <button className="link" type="button" onClick={() => onSave({ flag: edit?.flag })}>
            Restore the original card
          </button>
        )}
      </form>
    </section>
  );
}
