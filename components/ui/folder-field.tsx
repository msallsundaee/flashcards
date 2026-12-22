"use client";

import { useState } from "react";

/** Which folder a deck goes in: none, one there is, or a new one by name. */
export function FolderField({ folders, value, onChange }: { folders: string[]; value: string; onChange: (folder: string) => void }) {
  const [naming, setNaming] = useState(false);
  return (
    <>
      <label className="field">
        Folder
        <select
          value={naming ? "new" : `in:${value}`}
          onChange={(e) => {
            const fresh = e.target.value === "new";
            setNaming(fresh);
            onChange(fresh ? "" : e.target.value.slice(3));
          }}
        >
          <option value="in:">None</option>
          {folders.map((f) => (
            <option key={f} value={`in:${f}`}>
              {f}
            </option>
          ))}
          <option value="new">New folder…</option>
        </select>
      </label>
      {naming && (
        <label className="field">
          New folder name
          <input type="text" value={value} maxLength={40} autoFocus onChange={(e) => onChange(e.target.value)} />
        </label>
      )}
    </>
  );
}
