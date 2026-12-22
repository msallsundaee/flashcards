"use client";

import { useState, type ReactNode } from "react";
import { Quiet, Rack } from "../illustrations/scenes";
import { Dialog } from "../ui/dialog";
import { FolderForm } from "./folder-form";

/** The decks of one folder, and where the folder itself is changed. */
export function FolderPage({ name, color, taken, empty, onBack, onAdd, onEdit, onDelete, children }: { name: string; color: string | undefined; taken: string[]; empty: boolean; onBack: () => void; onAdd: () => void; onEdit: (name: string, color: string) => void; onDelete: () => void; children: ReactNode }) {
  const [editing, setEditing] = useState(false);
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
        <div className="shelf-tools head-end">
          <button className="btn btn-shell icon-on-phone" aria-haspopup="dialog" aria-label="Add deck" onClick={onAdd}>
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="M10 4v12M4 10h12" />
            </svg>
            <span>Add deck</span>
          </button>
          <button className="icon-btn" aria-label="Edit folder" aria-haspopup="dialog" onClick={() => setEditing(true)}>
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="M4 16l.8-3.4 8.6-8.6 2.6 2.6-8.6 8.6zM11.6 5.8l2.6 2.6" />
            </svg>
          </button>
        </div>
      </header>
      {empty && (
        <section className="label folder-empty">
          <Quiet art={<Rack />}>No decks in here yet. Add one, or open a deck you have and tap its pencil to move it in.</Quiet>
          <button className="btn btn-ink" aria-haspopup="dialog" onClick={onAdd}>
            Add deck
          </button>
        </section>
      )}
      {children}
      <Dialog open={editing} onClose={() => setEditing(false)} label="Edit folder">
        <FolderForm
          title="Edit folder"
          save="Save"
          start={{ name, color: color ?? "Black" }}
          taken={taken}
          onClose={() => setEditing(false)}
          onDelete={onDelete}
          onSave={(next, c) => {
            setEditing(false);
            onEdit(next, c);
          }}
        />
      </Dialog>
    </main>
  );
}
