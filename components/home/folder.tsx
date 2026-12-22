"use client";

import "./folder.css";
import { useState, type CSSProperties } from "react";
import type { Deck } from "@/lib/apkg";
import { DECK_COLORS } from "@/lib/cards";
import { today, type Settings } from "@/lib/store";

/** A folder on the home page: its decks stand in the pocket, their coloured tops showing. */
export function Folder({ name, color, decks, index, settings, onOpen }: { name: string; color: string | undefined; decks: Deck[]; index: number; settings: Settings; onOpen: () => void }) {
  // Read once on mount: the shelf remounts whenever a study session ends.
  const [ready] = useState(() => decks.reduce((n, deck) => n + today(deck, settings).total, 0));
  const cards = decks.reduce((n, deck) => n + deck.cards.length, 0);
  return (
    <li className="folder-slot" style={{ "--i": index } as CSSProperties}>
      <button className="folder" style={color && color !== "Black" ? ({ "--folder": DECK_COLORS[color] } as CSSProperties) : undefined} onClick={onOpen}>
        <span className="folder-files" aria-hidden="true">
          {decks.slice(0, 3).map((deck, i, shown) => (
            <span key={deck.id} className="folder-file" style={{ "--deck": DECK_COLORS[deck.color ?? "Black"], "--back": shown.length - 1 - i } as CSSProperties}>
              {deck.name}
            </span>
          ))}
        </span>
        <span className="folder-front">
          <span className="folder-name">{name}</span>
          <span className="folder-line">
            {decks.length} {decks.length === 1 ? "deck" : "decks"} · {cards} {cards === 1 ? "card" : "cards"}
          </span>
          <span className="folder-ready">{!decks.length ? "Tap to add decks" : ready > 0 ? `${ready} ready to study` : "All done for today"}</span>
        </span>
      </button>
    </li>
  );
}
