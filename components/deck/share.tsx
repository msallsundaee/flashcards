"use client";

import { useEffect, useState } from "react";
import type { Deck } from "@/lib/apkg";
import { packDeck, packLink } from "@/lib/share";
import { loadEdits } from "@/lib/store";

/** The deck as a file: the share sheet on a phone that takes such files, a download everywhere else. */
async function exportFile(deck: Deck) {
  const file = new File([packDeck(deck, loadEdits(deck.id))], `${deck.name.replace(/[\\/:*?"<>|]/g, " ").trim() || "deck"}.json`, { type: "application/json" });
  if (matchMedia("(pointer: coarse)").matches && navigator.canShare?.({ files: [file] })) {
    try {
      return await navigator.share({ files: [file], title: deck.name });
    } catch (e) {
      // Closing the share sheet is a choice, not a failure.
      if ((e as Error).name === "AbortError") return;
    }
  }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(file);
  a.download = file.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60_000);
}

export function Share({ deck, onClose }: { deck: Deck; onClose: () => void }) {
  // Made ahead of the tap: Safari only lets a page copy in the same moment as the tap.
  const [link, setLink] = useState<string | null>();
  const [copy, setCopy] = useState<"" | "done" | "failed">("");
  useEffect(() => {
    let live = true;
    packLink(deck, loadEdits(deck.id))
      .catch(() => null)
      .then((path) => live && setLink(path && window.location.origin + path));
    return () => {
      live = false;
    };
  }, [deck]);
  const extra = deck.builtIn && (deck.cards.some((c) => c.own) || Object.values(loadEdits(deck.id)).some((e) => e.answers?.length));

  return (
    <section className="label">
      <div className="band band-ink">
        <h2 className="band-state">Share deck</h2>
      </div>
      <div className="dialog-body" data-focus tabIndex={-1} style={{ outline: "none" }}>
        <p>
          {link === null
            ? "This deck cannot fit in a link, because it has pictures, many cards or came from a file. Export it and send the file instead."
            : extra
              ? "The link opens the original deck. To include cards you added and answers you fixed, export a file."
              : "Send the link and your classmate gets this deck. Or export it as a file."}{" "}
          Your progress, notes and flags are never shared.
        </p>
        <div className="dialog-actions">
          {link !== null && (
            <button
              className="btn btn-ink"
              disabled={!link}
              onClick={() =>
                navigator.clipboard.writeText(link!).then(
                  () => setCopy("done"),
                  () => setCopy("failed"),
                )
              }
            >
              <span role="status">{copy === "done" ? "Link copied" : "Copy link"}</span>
            </button>
          )}
          <button className={link === null ? "btn btn-ink" : "btn btn-line"} onClick={() => exportFile(deck)}>
            Export file
          </button>
          {link === null && (
            <button className="btn btn-line" onClick={onClose}>
              Cancel
            </button>
          )}
        </div>
        {copy === "failed" && (
          <label className="field">
            Your browser blocked copying. Copy it from here:
            <input type="text" readOnly value={link ?? ""} onFocus={(e) => e.target.select()} />
          </label>
        )}
        {link !== null && (
          <button className="link" onClick={onClose}>
            Done
          </button>
        )}
      </div>
    </section>
  );
}
