"use client";

import { useState } from "react";
import type { Card } from "@/lib/apkg";
import { plain, type Edit } from "@/lib/cards";

/** Correct the answer of a multiple-choice card and keep a note on any card. */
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
