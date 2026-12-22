import type { ReactNode } from "react";

/** Asks before something is lost. Goes inside a Dialog; focus starts on the safe answer, and Escape gives it too. */
export function Confirm({ title, yes, no = "Keep", onYes, onNo, children }: { title: string; yes: string; no?: string; onYes: () => void; onNo: () => void; children: ReactNode }) {
  return (
    <section className="label" role="alertdialog" aria-label={title}>
      <div className="band band-ink">
        <h2 className="band-state">{title}</h2>
      </div>
      <div className="dialog-body">
        <p>{children}</p>
        <div className="dialog-actions">
          <button className="btn btn-danger" type="button" onClick={onYes}>
            {yes}
          </button>
          {/* autoFocus for when this takes the place of a form in an open pop-up. */}
          <button className="btn btn-line" type="button" data-focus data-cancel autoFocus onClick={onNo}>
            {no}
          </button>
        </div>
      </div>
    </section>
  );
}
