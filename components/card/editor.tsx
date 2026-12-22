"use client";

import { useState } from "react";
import type { Card } from "@/lib/apkg";
import { plain, type Edit } from "@/lib/cards";
import { Confirm } from "../ui/confirm";

/** Correct the answer of a multiple-choice card and keep a note on any card. */
export function Editor({ card, n, edit, onSave, onCancel }: { card: Card; n: number; edit: Edit | undefined; onSave: (e: Edit) => void; onCancel: () => void }) {
  const quiz = card.quiz;
  const [answers, setAnswers] = useState<string[]>(edit?.answers?.length ? edit.answers : (quiz?.answers ?? []));
  const [note, setNote] = useState(edit?.note ?? "");
  const changed = !!quiz && [...answers].sort().join() !== [...quiz.answers].sort().join();
  const invalid = !!quiz && answers.length === 0;

  const [asking, setAsking] = useState<"discard" | "restore" | null>(null);
  const start = edit?.answers?.length ? edit.answers : (quiz?.answers ?? []);
  const typed = note.trim() !== (edit?.note ?? "") || [...answers].sort().join() !== [...start].sort().join();

  if (asking === "discard") {
    return (
      <Confirm title="Discard changes" yes="Discard" no="Keep editing" onYes={onCancel} onNo={() => setAsking(null)}>
        Your changes to card {n} are not saved yet. Discard them?
      </Confirm>
    );
  }
  if (asking === "restore") {
    return (
      <Confirm title="Restore card" yes="Restore" onYes={() => onSave({ flag: edit?.flag })} onNo={() => setAsking(null)}>
        Put card {n} back to its original? Your note and any answer fix on it are deleted. This cannot be undone.
      </Confirm>
    );
  }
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
          <button className="btn btn-line" type="button" data-cancel onClick={() => (typed ? setAsking("discard") : onCancel())}>
            Cancel
          </button>
        </div>
        {(edit?.answers?.length || edit?.note) && (
          <button className="link" type="button" onClick={() => setAsking("restore")}>
            Restore the original card
          </button>
        )}
      </form>
    </section>
  );
}
