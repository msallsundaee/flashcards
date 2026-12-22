import type { Deck } from "@/lib/apkg";
import { DECK_COLORS } from "@/lib/cards";
import { Envelope } from "../illustrations/scenes";

/** Asks before a deck that arrived as a link is added. */
export function SharedDeck({ deck, onAdd, onClose }: { deck: Deck; onAdd: () => void; onClose: () => void }) {
  return (
    <section className="label">
      <div className="band band-ink" style={{ background: DECK_COLORS[deck.color ?? "Black"] }}>
        <h2 className="band-state">Shared with you</h2>
        <span className="band-no">
          {deck.cards.length} <small>{deck.cards.length === 1 ? "card" : "cards"}</small>
        </span>
      </div>
      <div className="dialog-body">
        <Envelope color={DECK_COLORS[deck.color ?? "Black"]} />
        <p style={{ textAlign: "center" }}>
          Add <b>{deck.name}</b> to your decks?
        </p>
        <div className="dialog-actions">
          <button className="btn btn-ink" data-focus onClick={onAdd}>
            Add deck
          </button>
          <button className="btn btn-line" onClick={onClose}>
            Not now
          </button>
        </div>
      </div>
    </section>
  );
}
