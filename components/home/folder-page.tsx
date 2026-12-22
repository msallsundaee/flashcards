"use client";

import { useState, type ReactNode } from "react";
import { DECK_COLORS } from "@/lib/cards";
import { Dialog } from "../ui/dialog";
import { Swatches } from "../ui/swatches";

/** The decks of one folder, and where its name and colour are changed. */
export function FolderPage({ name, color, onBack, onEdit, children }: { name: string; color: string | undefined; onBack: () => void; onEdit: (name: string, color: string) => void; children: ReactNode }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState({ name, color: color ?? "Black" });
  return (
    <main className="shelf folder-page">
      <header className="study-head">
        <button className="icon-btn" onClick={onBack} aria-label="Back to decks">
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M12 4l-6 6 6 6" />
          </svg>
        </button>
        <div className="study-title">
          <h1>{name}</h1>
        </div>
        <button
          className="icon-btn head-end"
          aria-label="Edit folder"
          aria-haspopup="dialog"
          onClick={() => {
            setDraft({ name, color: color ?? "Black" });
            setEditing(true);
          }}
        >
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M4 16l.8-3.4 8.6-8.6 2.6 2.6-8.6 8.6zM11.6 5.8l2.6 2.6" />
          </svg>
        </button>
      </header>
      <ul className="shelf-list">{children}</ul>
      <Dialog open={editing} onClose={() => setEditing(false)} label="Edit folder">
        <section className="label">
          <div className="band band-ink" style={{ background: DECK_COLORS[draft.color] }}>
            <h2 className="band-state">Edit folder</h2>
          </div>
          <form
            className="dialog-body"
            onSubmit={(e) => {
              e.preventDefault();
              if (!draft.name.trim()) return;
              setEditing(false);
              onEdit(draft.name.trim(), draft.color);
            }}
          >
            <label className="field">
              Folder name
              <input type="text" value={draft.name} maxLength={40} data-focus onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
            </label>
            <Swatches value={draft.color} onChange={(c) => setDraft({ ...draft, color: c })} />
            <div className="dialog-actions">
              <button className="btn btn-ink" type="submit" disabled={!draft.name.trim()}>
                Save
              </button>
              <button className="btn btn-line" type="button" onClick={() => setEditing(false)}>
                Cancel
              </button>
            </div>
          </form>
        </section>
      </Dialog>
    </main>
  );
}
