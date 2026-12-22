import "./finish.css";
import type { ReactNode } from "react";
import { Flask, type Layer } from "../illustrations/flask";

/** The end of a session: the flask, what happened in it, and where to go next. */
export function Finish({ title, text, layers, children }: { title: string; text: string; layers: Layer[]; children: ReactNode }) {
  const total = layers.reduce((sum, l) => sum + l.n, 0);
  return (
    <section className="finish">
      <Flask layers={layers} total={total} />
      <h2>{title}</h2>
      <p>{text}</p>
      {total > 0 && (
        <ul className="finish-key">
          {layers.map(
            (l) =>
              l.n > 0 && (
                <li key={l.name}>
                  <i data-tone={l.tone} aria-hidden="true" />
                  <b>{l.n}</b> {l.name}
                </li>
              ),
          )}
        </ul>
      )}
      <div className="finish-actions">{children}</div>
    </section>
  );
}
