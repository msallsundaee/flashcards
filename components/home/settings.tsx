"use client";

import { Switch } from "@base-ui/react/switch";
import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup } from "@base-ui/react/toggle-group";
import { useTheme } from "next-themes";
import { NO_LIMIT, type Settings } from "@/lib/store";

export function SettingsPanel({ settings, onChange, onClose }: { settings: Settings; onChange: (patch: Partial<Settings>) => void; onClose: () => void }) {
  const { theme, setTheme } = useTheme();
  return (
    <section className="label settings">
    <div className="band band-ink">
      <h2 className="band-state">Settings</h2>
    </div>
    <div className="settings-body">
      <div className="list">
        <div className="row">
          <span className="row-text">Appearance</span>
          {/* One choice, never none: pressing the active item again reports an empty list, which is ignored. */}
          <ToggleGroup className="seg" aria-label="Appearance" value={theme ? [theme] : []} onValueChange={(v) => v[0] && setTheme(v[0])}>
            <Toggle className="seg-item" value="system">
              Auto
            </Toggle>
            <Toggle className="seg-item" value="light">
              Light
            </Toggle>
            <Toggle className="seg-item" value="dark">
              Dark
            </Toggle>
          </ToggleGroup>
        </div>
        <div className="row">
          <span className="row-text">Card text</span>
          <ToggleGroup className="seg" aria-label="Card text size" value={[settings.textSize]} onValueChange={(v) => v[0] && onChange({ textSize: v[0] as Settings["textSize"] })}>
            <Toggle className="seg-item" value="s">
              Small
            </Toggle>
            <Toggle className="seg-item" value="m">
              Normal
            </Toggle>
            <Toggle className="seg-item" value="l">
              Large
            </Toggle>
          </ToggleGroup>
        </div>
      </div>
      <div className="list">
        <label className="row">
          <span className="row-text">
            No daily limit
            <small>Every new card is ready to study</small>
          </span>
          <Switch.Root className="switch" checked={settings.newPerDay >= NO_LIMIT} onCheckedChange={(on) => onChange({ newPerDay: on ? NO_LIMIT : 20 })}>
            <Switch.Thumb className="switch-thumb" />
          </Switch.Root>
        </label>
        {settings.newPerDay < NO_LIMIT && (
          <label className="row">
            <span className="row-text">New cards a day, per deck</span>
            <input
              type="number"
              inputMode="numeric"
              min={0}
              max={200}
              value={settings.newPerDay}
              onChange={(e) => onChange({ newPerDay: Math.max(0, Math.min(200, Math.round(Number(e.target.value)) || 0)) })}
            />
          </label>
        )}
        <label className="row">
          <span className="row-text">
            Shuffle new cards
            <small>Instead of following the reviewer&apos;s order</small>
          </span>
          <Switch.Root className="switch" checked={settings.shuffleNew} onCheckedChange={(on) => onChange({ shuffleNew: on })}>
            <Switch.Thumb className="switch-thumb" />
          </Switch.Root>
        </label>
        <label className="row">
          <span className="row-text">
            Shuffle answer options
            <small>Options that point at each other, like &ldquo;All of the above&rdquo;, keep their order</small>
          </span>
          <Switch.Root className="switch" checked={settings.shuffleOptions} onCheckedChange={(on) => onChange({ shuffleOptions: on })}>
            <Switch.Thumb className="switch-thumb" />
          </Switch.Root>
        </label>
      </div>
      <button className="btn btn-ink" onClick={() => onClose()}>
        Done
      </button>
    </div>
    </section>
  );
}
