"use client";

import { useRef, useState } from "react";
import type { Card } from "@/lib/apkg";
import { ownCard } from "@/lib/cards";

/** Write a card, or change one written here. After adding, the form empties and stays open for the next card. */
export function CardForm({ card, onSave, onClose, onDelete }: { card?: Card; onSave: (card: Card) => Promise<void>; onClose: () => void; onDelete?: () => void }) {
  const [q, setQ] = useState(card?.own?.q ?? "");
  const [a, setA] = useState(card?.own?.a ?? "");
  const [others, setOthers] = useState(card?.own?.others.join("\n") ?? "");
  const [added, setAdded] = useState(0);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const question = useRef<HTMLTextAreaElement>(null);
  const ready = !!q.trim() && !!a.trim() && !saving;

  async function save() {
    setSaving(true);
    setError("");
    try {
      await onSave(ownCard({ q, a, others: others.split("\n") }, card?.id));
      if (card) return;
      setQ("");
      setA("");
      setOthers("");
      setAdded(added + 1);
      question.current?.focus();
    } catch {
      setError("The card could not be saved. This device may be out of space.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="label">
      <div className="band band-ink">
        <h2 className="band-state">{card ? "Edit your card" : "New card"}</h2>
        {added > 0 && (
          <span className="band-no" role="status">
            {added} <small>added</small>
          </span>
        )}
      </div>
      <form
        className="dialog-body"
        onSubmit={(e) => {
          e.preventDefault();
          if (ready) save();
        }}
      >
        <label className="field">
          Question
          <textarea ref={question} rows={2} value={q} data-focus onChange={(e) => setQ(e.target.value)} />
        </label>
        <label className="field">
          Answer
          <textarea rows={2} value={a} onChange={(e) => setA(e.target.value)} />
        </label>
        <label className="field">
          Wrong choices, one per line (optional)
          <textarea rows={3} value={others} placeholder="Add some to make it multiple choice" onChange={(e) => setOthers(e.target.value)} />
        </label>
        {error && (
          <p className="field-error" role="alert">
            {error}
          </p>
        )}
        <div className="dialog-actions">
          <button className="btn btn-ink" type="submit" disabled={!ready}>
            Save card
          </button>
          <button className="btn btn-line" type="button" onClick={onClose}>
            {added > 0 ? "Done" : "Cancel"}
          </button>
        </div>
        {onDelete && (
          <button className="link" type="button" onClick={onDelete}>
            Delete this card
          </button>
        )}
      </form>
    </section>
  );
}
