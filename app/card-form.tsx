"use client";

import "./card-form.css";
import { useRef, useState } from "react";
import type { Card } from "@/lib/apkg";
import { ownCard } from "@/lib/cards";

/** A phone photo is several megabytes; 1400px on the long side still zooms well and weighs a few hundred kilobytes. */
async function shrink(file: File): Promise<string> {
  const photo = await createImageBitmap(file);
  const scale = Math.min(1, 1400 / Math.max(photo.width, photo.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(photo.width * scale));
  canvas.height = Math.max(1, Math.round(photo.height * scale));
  const ctx = canvas.getContext("2d")!;
  // JPEG has no transparency; without this a see-through diagram turns black.
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(photo, 0, 0, canvas.width, canvas.height);
  photo.close();
  return canvas.toDataURL("image/jpeg", 0.85);
}

/** Write a card, or change one written here. After adding, the form empties and stays open for the next card. */
export function CardForm({ card, onSave, onClose, onDelete }: { card?: Card; onSave: (card: Card) => Promise<void>; onClose: () => void; onDelete?: () => void }) {
  const [q, setQ] = useState(card?.own?.q ?? "");
  const [a, setA] = useState(card?.own?.a ?? "");
  const [others, setOthers] = useState(card?.own?.others.join("\n") ?? "");
  const [image, setImage] = useState(card?.own?.image);
  const picker = useRef<HTMLInputElement>(null);
  const [added, setAdded] = useState(0);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const question = useRef<HTMLTextAreaElement>(null);
  const ready = (!!q.trim() || !!image) && !!a.trim() && !saving;

  async function save() {
    setSaving(true);
    setError("");
    try {
      await onSave(ownCard({ q, a, others: others.split("\n"), image }, card?.id));
      if (card) return;
      setQ("");
      setA("");
      setOthers("");
      setImage(undefined);
      setAdded(added + 1);
      question.current?.focus();
    } catch {
      setError("The card could not be saved. This device may be out of space.");
    } finally {
      setSaving(false);
    }
  }

  async function addPicture(file: File | undefined) {
    if (!file) return;
    setError("");
    try {
      setImage(await shrink(file));
    } catch {
      setError("That picture could not be read. Try a JPEG or PNG.");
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
        <div className="picture">
          {image && (
            // eslint-disable-next-line @next/next/no-img-element -- a data URL from this device, nothing to optimise
            <img src={image} alt="Your picture" />
          )}
          <button className="link" type="button" onClick={() => picker.current?.click()}>
            {image ? "Change picture" : "Add a picture"}
          </button>
          {image && (
            <button className="link" type="button" onClick={() => setImage(undefined)}>
              Remove
            </button>
          )}
          <input
            ref={picker}
            type="file"
            accept="image/*"
            hidden
            onChange={(e) => {
              addPicture(e.target.files?.[0]);
              // So choosing the same file again still counts as a change.
              e.target.value = "";
            }}
          />
        </div>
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
