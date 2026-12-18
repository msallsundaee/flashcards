"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Deck } from "@/lib/apkg";
import { breakdown } from "@/lib/cards";
import { deleteDeck, importFile, listDecks, loadSettings, renameDeck, allowMore, saveSettings, syncBuiltIn, today, NO_LIMIT, type Settings } from "@/lib/store";
import DeckPage from "./deck";
import Drill from "./drill";
import Study from "./study";
import { Dialog } from "./card";
import "./shelf.css";

// The open deck and mode live in the URL (?deck=id&mode=study) so the browser's Back button works.
const subscribe = (cb: () => void) => {
  window.addEventListener("popstate", cb);
  return () => window.removeEventListener("popstate", cb);
};
const readSearch = () => window.location.search;
function go(query: string, replace = false) {
  const url = query ? `?${query}` : window.location.pathname;
  if (replace) window.history.replaceState(null, "", url);
  else window.history.pushState({ app: true }, "", url);
  window.dispatchEvent(new PopStateEvent("popstate"));
}
/**
 * Step back to the screen the user came from. A page opened straight from a link or a reload has no
 * such screen, so it is replaced by `fallback`; pushing instead would make Back bounce between the two.
 */
function leave(fallback: string) {
  if (window.history.state?.app) window.history.back();
  else go(fallback, true);
}

export default function App() {
  const [decks, setDecks] = useState<Deck[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reading, setReading] = useState<string | null>(null);
  const [settings, setSettings] = useState<Settings | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const search = useSyncExternalStore(subscribe, readSearch, () => "");
  const fileInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let live = true;
    listDecks()
      .then((have) => {
        if (!live) return have;
        setSettings(loadSettings());
        if (have.length) setDecks(have);
        return syncBuiltIn(have);
      })
      .then((all) => live && setDecks(all))
      .catch((e: Error) => live && setError(e.message || "Could not load your decks. Reload the page to try again."));
    return () => {
      live = false;
    };
  }, []);

  async function upload(file: File | undefined) {
    if (!file) return;
    setError(null);
    setReading(file.name);
    try {
      const deck = await importFile(file);
      setDecks((d) => [...(d ?? []), deck]);
    } catch (e) {
      setError((e as Error).message || "That file could not be read.");
    } finally {
      setReading(null);
      if (fileInput.current) fileInput.current.value = "";
    }
  }

  function change(patch: Partial<Settings>) {
    if (!settings) return;
    const next = { ...settings, ...patch };
    saveSettings(next);
    setSettings(next);
  }

  const params = new URLSearchParams(search);
  const open = decks?.find((d) => d.id === params.get("deck"));
  if (open) {
    const home = `deck=${encodeURIComponent(open.id)}`;
    const mode = params.get("mode");
    if (mode === "study") return <Study key={open.id} deck={open} onExit={() => leave(home)} />;
    if (mode === "review") return <Drill key={search} deck={open} params={params} onExit={() => leave(home)} />;
    return (
      <DeckPage
        key={open.id}
        deck={open}
        onBack={() => leave("")}
        onOpen={(query) => go(`${home}&${query}`)}
        onRename={async (name) => {
          const next = await renameDeck(open, name);
          setDecks((d) => d?.map((x) => (x.id === next.id ? next : x)) ?? null);
        }}
      />
    );
  }

  return (
    <main className="shelf">
      {settings && decks && decks.length > 0 && (
        <Hello key={`${decks.length}:${settings.newPerDay}`} decks={decks} settings={settings} onStudy={(id) => go(`deck=${encodeURIComponent(id)}&mode=study`)} />
      )}

      <header className="shelf-head">
        <h1>Decks</h1>
        <div className="shelf-tools">
          <button className="btn btn-shell" onClick={() => setShowSettings(true)} aria-haspopup="dialog" disabled={!settings}>
            Settings
          </button>
          <button className="btn btn-shell" onClick={() => fileInput.current?.click()} disabled={!!reading}>
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="M10 4v12M4 10h12" />
            </svg>
            Add deck
          </button>
        </div>
        <input ref={fileInput} type="file" accept=".apkg" hidden onChange={(e) => upload(e.target.files?.[0])} />
      </header>

      {error && (
        <p className="notice" role="alert">
          {error}
        </p>
      )}

      {settings && (
        <Dialog open={showSettings} onClose={() => setShowSettings(false)} label="Settings">
          <section className="label settings">
          <div className="band band-ink">
            <h2 className="band-state">Settings</h2>
          </div>
          <div className="settings-body">
            {settings.newPerDay < NO_LIMIT && (
              <label className="field">
                New cards a day, per deck
                <input
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={200}
                  value={settings.newPerDay}
                  onChange={(e) => change({ newPerDay: Math.max(0, Math.min(200, Math.round(Number(e.target.value)) || 0)) })}
                />
              </label>
            )}
            <label className="check">
              <input type="checkbox" checked={settings.newPerDay >= NO_LIMIT} onChange={(e) => change({ newPerDay: e.target.checked ? NO_LIMIT : 20 })} />
              <span>No daily limit: every new card is ready to study</span>
            </label>
            <label className="check">
              <input type="checkbox" checked={settings.shuffleNew} onChange={(e) => change({ shuffleNew: e.target.checked })} />
              <span>Shuffle new cards instead of following the reviewer&apos;s order</span>
            </label>
            <label className="check">
              <input type="checkbox" checked={settings.shuffleOptions} onChange={(e) => change({ shuffleOptions: e.target.checked })} />
              <span>
                Shuffle the answer options. Options that point at each other, like &ldquo;All of the above&rdquo;, keep their order.
              </span>
            </label>
            <button className="btn btn-ink" onClick={() => setShowSettings(false)}>
              Done
            </button>
          </div>
          <div className="lot">
            <span>Saved as you change them</span>
          </div>
          </section>
        </Dialog>
      )}

      <ul className="shelf-list">
        {settings &&
          decks?.map((deck, index) => (
            <DeckLabel
              key={`${deck.id}:${settings.newPerDay}`}
              index={index}
              deck={deck}
              settings={settings}
              onOpen={(query) => go(`deck=${encodeURIComponent(deck.id)}${query ? `&${query}` : ""}`)}
              onDelete={async () => {
                await deleteDeck(deck.id);
                setDecks((d) => d?.filter((x) => x.id !== deck.id) ?? null);
              }}
            />
          ))}
        {(!decks || reading) && !error && (
          <li className="label deck is-loading" aria-busy="true">
            <div className="band band-ink">
              <span className="band-name">{reading ?? "Getting your decks ready"}</span>
            </div>
            <div className="deck-body">
              <p className="deck-status">{reading ? "Reading the cards and images…" : "This takes a few seconds the first time."}</p>
            </div>
          </li>
        )}
      </ul>

      <p className="shelf-note">Add any Anki deck saved as a .apkg file. Decks and progress stay on this device.</p>
    </main>
  );
}

function DeckLabel({ deck, index, settings, onOpen, onDelete }: { deck: Deck; index: number; settings: Settings; onOpen: (query: string) => void; onDelete: () => void }) {
  // Read once on mount: the shelf remounts whenever a study session ends.
  const [now] = useState(() => {
    const t = today(deck, settings);
    const parts = breakdown(t.ids, t.progress);
    const pct = (n: number) => Math.round((n / Math.max(1, t.ids.length)) * 100);
    return { ...t, parts, started: pct(t.ids.length - parts.fresh), known: pct(parts.known) };
  });
  const [confirming, setConfirming] = useState(false);
  const { counts, total, more } = now;

  return (
    // The label sits on a stack: one sheet beneath it, two for a big deck. --i staggers the entrance.
    <li className="deck-stack" data-thick={deck.cards.length > 200 || undefined} style={{ "--i": index } as React.CSSProperties}>
     <article className="label deck">
      <div className="band band-ink">
        <h2 className="band-name">{deck.name}</h2>
        <span className="band-no">
          {deck.cards.length} <small>cards</small>
        </span>
      </div>
      {/* How far through the deck: learning, reviewing, known well; the rest is not started. The lot line says it in words. */}
      <div className="dp-bar deck-fill" aria-hidden="true">
        {(["learning", "reviewing", "known", "fresh"] as const).map((part) => now.parts[part] > 0 && <i key={part} data-part={part} style={{ flexGrow: now.parts[part] }} />)}
      </div>
      <div className="deck-body">
        <dl className="tally">
          <div data-state="new" data-empty={counts.fresh === 0 || undefined}>
            <dt>New</dt>
            <dd>{counts.fresh}</dd>
          </div>
          <div data-state="learning" data-empty={counts.learning === 0 || undefined}>
            <dt>Learning</dt>
            <dd>{counts.learning}</dd>
          </div>
          <div data-state="review" data-empty={counts.due === 0 || undefined}>
            <dt>Due</dt>
            <dd>{counts.due}</dd>
          </div>
        </dl>
        <div className="deck-actions">
          {total > 0 ? (
            <button className="btn btn-ink" onClick={() => onOpen("mode=study")}>
              Study {total} {total === 1 ? "card" : "cards"}
            </button>
          ) : more > 0 ? (
            <button
              className="btn btn-ink"
              onClick={() => {
                allowMore(deck.id, more, settings);
                onOpen("mode=study");
              }}
            >
              Study {more} more new {more === 1 ? "card" : "cards"}
            </button>
          ) : (
            <p className="deck-status">Nothing due today. Come back tomorrow.</p>
          )}
          <button className="btn btn-line" onClick={() => onOpen("")}>
            Progress and missed cards
          </button>
        </div>
      </div>
      <div className="lot">
        <span>
          {now.started}% started · {now.known}% known well
        </span>
        {!deck.builtIn && (
          <button className="link" onClick={() => setConfirming(true)}>
            Delete
          </button>
        )}
      </div>
     </article>
      <Dialog open={confirming} onClose={() => setConfirming(false)} label="Delete deck">
        <section className="label">
          <div className="band band-ink">
            <h2 className="band-state">Delete deck</h2>
          </div>
          <div className="dialog-body">
            <p>
              Delete <b>{deck.name}</b>? Its progress, notes and flags go with it. This cannot be undone.
            </p>
            <div className="dialog-actions">
              <button className="btn btn-danger" onClick={onDelete}>
                Delete
              </button>
              <button className="btn btn-line" data-focus onClick={() => setConfirming(false)}>
                Keep
              </button>
            </div>
          </div>
        </section>
      </Dialog>
    </li>
  );
}

/** The top of the shelf: a greeting and a button into the deck with the most waiting. */
function Hello({ decks, settings, onStudy }: { decks: Deck[]; settings: Settings; onStudy: (deckId: string) => void }) {
  // Read once on mount: the shelf remounts whenever a study session ends.
  const [now] = useState(() => {
    const waiting = decks.map((deck) => ({ deck, ...today(deck, settings) }));
    const next = [...waiting].sort((a, b) => b.total - a.total)[0];
    const hour = new Date().getHours();
    return {
      greeting: hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening",
      total: waiting.reduce((n, w) => n + w.total, 0),
      next: next.deck,
      started: next.unseen < next.ids.length,
    };
  });
  const { total } = now;

  return (
    <section className="hello" aria-label="Today">
      <div>
        <p className="hello-title">{now.greeting}</p>
        <p className="hello-line">
          {total > 0 ? (
            <>
              <b>{total}</b> {total === 1 ? "card" : "cards"}
              {decks.length > 1 ? ` in ${decks.length} decks` : ""}. Study well.
            </>
          ) : (
            "All done for today."
          )}
        </p>
        {total > 0 && (
          <button className="btn btn-label hello-go" onClick={() => onStudy(now.next.id)}>
            {now.started ? "Continue" : "Start"} {now.next.name}
          </button>
        )}
      </div>
    </section>
  );
}
