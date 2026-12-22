"use client";

import "./card-form.css";
import { useRef, useState } from "react";
import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup } from "@base-ui/react/toggle-group";
import type { Card } from "@/lib/apkg";
import { ownCard } from "@/lib/cards";
import { Confirm } from "../ui/confirm";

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

// Three wrong choices to start, the usual A to D. Rows left empty are ignored.
const BLANK = ["", "", ""];
// ownCard keeps at most this many.
const MOST = 7;

/** Write a card, or change one written here. After adding, the form empties and stays open for the next card. */
export function CardForm({ card, onSave, onClose, onDelete }: { card?: Card; onSave: (card: Card) => Promise<void>; onClose: () => void; onDelete?: () => void }) {
  const [q, setQ] = useState(card?.own?.q ?? "");
  const [a, setA] = useState(card?.own?.a ?? "");
  const [kind, setKind] = useState(card?.own?.others.length ? "choice" : "flip");
  const [others, setOthers] = useState(() => [...(card?.own?.others ?? []), ...BLANK].slice(0, Math.max(BLANK.length, card?.own?.others.length ?? 0)));
  const choices = useRef<HTMLFieldSetElement>(null);
  const multiple = kind === "choice";
  const [image, setImage] = useState(card?.own?.image);
  const picker = useRef<HTMLInputElement>(null);
  const [added, setAdded] = useState(0);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const question = useRef<HTMLTextAreaElement>(null);
  const ready = (!!q.trim() || !!image) && !!a.trim() && (!multiple || others.some((o) => o.trim() && o.trim() !== a.trim())) && !saving;

  async function save() {
    setSaving(true);
    setError("");
    try {
      await onSave(ownCard({ q, a, others: multiple ? others : [], image }, card?.id));
      if (card) return;
      setQ("");
      setA("");
      setOthers(BLANK);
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

  const [discarding, setDiscarding] = useState(false);
  const wrong = (list: string[]) => list.map((o) => o.trim()).filter(Boolean).join("\n");
  const typed = q.trim() !== (card?.own?.q ?? "") || a.trim() !== (card?.own?.a ?? "") || image !== card?.own?.image || wrong(multiple ? others : []) !== wrong(card?.own?.others ?? []);

  if (discarding) {
    return (
      <Confirm title={card ? "Discard changes" : "Discard card"} yes="Discard" no="Keep editing" onYes={onClose} onNo={() => setDiscarding(false)}>
        {card ? "Your changes to this card are" : "This card is"} not saved yet. Discard {card ? "them" : "it"}?
      </Confirm>
    );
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
        <div className="kind">
          <ToggleGroup className="seg" aria-label="Kind of card" value={[kind]} onValueChange={(v) => v[0] && setKind(v[0])}>
            <Toggle className="seg-item" value="flip">
              Flip card
            </Toggle>
            <Toggle className="seg-item" value="choice">
              Multiple choice
            </Toggle>
          </ToggleGroup>
          <p>{multiple ? "You pick the answer from a list." : "You think of the answer, then flip to check."}</p>
        </div>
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
        {multiple ? (
          <fieldset className="choices" ref={choices}>
            <legend>Choices</legend>
            <div className="choice" data-right>
              <svg viewBox="0 0 20 20" aria-hidden="true">
                <path d="M5 10.5l3.5 3.5L15 6.5" />
              </svg>
              <textarea rows={1} value={a} aria-label="Right answer" placeholder="Right answer" onChange={(e) => setA(e.target.value)} />
            </div>
            {others.map((text, i) => (
              <div className="choice" key={i}>
                <svg viewBox="0 0 20 20" aria-hidden="true">
                  <path d="M6 6l8 8M14 6l-8 8" />
                </svg>
                <textarea
                  rows={1}
                  value={text}
                  aria-label={`Wrong choice ${i + 1}`}
                  placeholder="Wrong choice"
                  onChange={(e) => setOthers(others.map((o, n) => (n === i ? e.target.value : o)))}
                />
              </div>
            ))}
            <div className="choices-foot">
              <span>The order is mixed for you.</span>
              {others.length < MOST && (
                <button
                  className="link"
                  type="button"
                  onClick={() => {
                    setOthers([...others, ""]);
                    requestAnimationFrame(() => choices.current?.querySelector<HTMLTextAreaElement>(".choice:nth-last-child(2) textarea")?.focus());
                  }}
                >
                  Add a choice
                </button>
              )}
            </div>
          </fieldset>
        ) : (
          <label className="field">
            Answer
            <textarea rows={2} value={a} onChange={(e) => setA(e.target.value)} />
          </label>
        )}
        {error && (
          <p className="field-error" role="alert">
            {error}
          </p>
        )}
        <div className="dialog-actions">
          <button className="btn btn-ink" type="submit" disabled={!ready}>
            Save card
          </button>
          <button className="btn btn-line" type="button" data-cancel onClick={() => (typed ? setDiscarding(true) : onClose())}>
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
