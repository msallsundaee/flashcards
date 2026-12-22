"use client";

import { useState } from "react";
import { DECK_COLORS } from "@/lib/cards";
import { Swatches } from "../ui/swatches";

/** A folder's name and colour, for a new one or one there is. */
export function FolderForm({ title, save, start, onSave, onClose, onDelete }: { title: string; save: string; start?: { name: string; color: string }; onSave: (name: string, color: string) => void; onClose: () => void; onDelete?: () => void }) {
  const [name, setName] = useState(start?.name ?? "");
  const [color, setColor] = useState(start?.color ?? "Black");
  return (
    <section className="label">
      <div className="band band-ink" style={{ background: DECK_COLORS[color] }}>
        <h2 className="band-state">{title}</h2>
      </div>
      <form
        className="dialog-body"
        onSubmit={(e) => {
          e.preventDefault();
          if (name.trim()) onSave(name.trim(), color);
        }}
      >
        <label className="field">
          Folder name
          <input type="text" value={name} maxLength={40} data-focus onChange={(e) => setName(e.target.value)} />
        </label>
        <Swatches value={color} onChange={setColor} />
        <div className="dialog-actions">
          <button className="btn btn-ink" type="submit" disabled={!name.trim()}>
            {save}
          </button>
          <button className="btn btn-line" type="button" onClick={onClose}>
            Cancel
          </button>
        </div>
        {onDelete && (
          <button className="link" type="button" onClick={onDelete}>
            Delete folder, keep its decks
          </button>
        )}
      </form>
    </section>
  );
}
