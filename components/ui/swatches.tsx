import { DECK_COLORS } from "@/lib/cards";

/** The colour picker for a deck or a folder. */
export function Swatches({ value, onChange }: { value: string; onChange: (color: string) => void }) {
  return (
    <fieldset>
      <legend>Color</legend>
      <div className="swatches">
        {Object.entries(DECK_COLORS).map(([key, hex]) => (
          <input key={key} type="radio" name="color" aria-label={key} title={key} checked={value === key} onChange={() => onChange(key)} style={{ backgroundColor: hex }} />
        ))}
      </div>
    </fieldset>
  );
}
