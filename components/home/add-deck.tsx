"use client";

import { useState } from "react";
import { FolderField } from "../ui/folder-field";

/** Name a new deck or import one, and choose the folder it lands in. */
export function AddDeck({ folders, inside, onCreate, onImport }: { folders: string[]; /** The folder this was opened from. */ inside: string; onCreate: (name: string, folder: string) => void; onImport: (folder: string) => void }) {
  const [name, setName] = useState("");
  const [folder, setFolder] = useState(inside);
  return (
    <section className="label">
      <div className="band band-ink">
        <h2 className="band-state">Add deck</h2>
      </div>
      <form
        className="dialog-body"
        onSubmit={(e) => {
          e.preventDefault();
          if (name.trim()) onCreate(name.trim(), folder.trim());
        }}
      >
        <label className="field">
          New deck name
          <input type="text" value={name} maxLength={60} data-focus onChange={(e) => setName(e.target.value)} />
        </label>
        <FolderField folders={folders} value={folder} onChange={setFolder} />
        <div className="dialog-actions">
          <button className="btn btn-ink" type="submit" disabled={!name.trim()}>
            Create
          </button>
          <button className="btn btn-line" type="button" onClick={() => onImport(folder.trim())}>
            Import a file
          </button>
        </div>
      </form>
    </section>
  );
}
