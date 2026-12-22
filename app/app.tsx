"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Deck } from "@/lib/apkg";
import { DECK_COLORS, breakdown } from "@/lib/cards";
import { createDeck, deleteDeck, importFile, listDecks, loadSettings, editDeck, saveDeck, allowMore, saveSettings, syncBuiltIn, today, NO_LIMIT, type Settings } from "@/lib/store";
import { unpackLink } from "@/lib/share";
import Browse from "./browse";
import DeckPage from "./deck";
import Drill from "./drill";
import { Help } from "./help";
import Study from "./study";
import { Switch } from "@base-ui/react/switch";
import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup } from "@base-ui/react/toggle-group";
import { useTheme } from "next-themes";
import { Dialog } from "./card";
import { Fan, Mark, Wordmark } from "./logo";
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
  // A new screen starts at its top; going Back is left to the browser, which returns to where you were.
  window.scrollTo(0, 0);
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
  const [showHelp, setShowHelp] = useState(false);
  const [addingDeck, setAddingDeck] = useState(false);
  const [deckName, setDeckName] = useState("");
  const { theme, setTheme, resolvedTheme } = useTheme();
  // The browser bar takes the shell colour of the theme actually showing, not the device's.
  useEffect(() => {
    if (resolvedTheme) document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute("content", resolvedTheme === "dark" ? "#111113" : "#f5f5f7"));
  }, [resolvedTheme]);
  // The opening screen (layout.tsx) lifts once the decks are in, but never before its animation has played.
  useEffect(() => {
    if (!decks && !error) return;
    const t = setTimeout(() => document.documentElement.setAttribute("data-ready", ""), Math.max(0, 1700 - performance.now()));
    return () => clearTimeout(t);
  }, [decks, error]);
  const textSize = settings?.textSize;
  useEffect(() => {
    if (textSize) document.documentElement.dataset.text = textSize;
  }, [textSize]);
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

  // A deck sent as a link waits here until the user says yes; opening a link alone adds nothing.
  const [shared, setShared] = useState<Deck | null>(null);
  const [askShared, setAskShared] = useState(false);
  useEffect(() => {
    const read = () => {
      const code = /^#deck=(.*)$/.exec(window.location.hash)?.[1];
      if (code === undefined) return;
      // Taken off the address so a reload or a bookmark does not ask again.
      window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
      unpackLink(code, `up-${Date.now()}`).then(
        (deck) => {
          setShared(deck);
          setAskShared(true);
        },
        (e: Error) => setError(e.message),
      );
    };
    read();
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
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
    const saveCards = async (cards: Deck["cards"]) => {
      const next = { ...open, cards };
      await saveDeck(next);
      setDecks((d) => d?.map((x) => (x.id === next.id ? next : x)) ?? null);
      return next;
    };
    if (mode === "study") return <Study key={open.id} deck={open} limit={Math.floor(Number(params.get("n"))) || undefined} onExit={() => leave(home)} />;
    if (mode === "browse") return <Browse key={open.id} deck={open} onCards={saveCards} onExit={() => leave(home)} />;
    if (mode === "review") return <Drill key={search} deck={open} params={params} onExit={() => leave(home)} />;
    return (
      <DeckPage
        key={open.id}
        deck={open}
        onBack={() => leave("")}
        onOpen={(query) => go(`${home}&${query}`)}
        onCards={saveCards}
        onEdit={async (name, color) => {
          const next = await editDeck(open, name, color);
          setDecks((d) => d?.map((x) => (x.id === next.id ? next : x)) ?? null);
        }}
      />
    );
  }

  return (
    <main className="shelf">
      <header className="brand">
        <Mark className="brand-mark" />
        <Wordmark className="brand-name" />
        <button className="icon-btn head-end" onClick={() => setShowSettings(true)} aria-label="Settings" aria-haspopup="dialog" disabled={!settings}>
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M3 6h7.5M15.5 6H17M3 14h1.5M9.5 14H17" />
            <circle cx="13" cy="6" r="2.5" />
            <circle cx="7" cy="14" r="2.5" />
          </svg>
        </button>
        <button className="icon-btn" onClick={() => setShowHelp(true)} aria-label="Help center" aria-haspopup="dialog">
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M7 7.4a3 3 0 1 1 4.4 2.7c-.9.5-1.4 1-1.4 2.1M10 15.6v.1" />
          </svg>
        </button>
      </header>
      {settings && <Hello key={`${decks?.length ?? "loading"}:${settings.newPerDay}`} decks={decks} settings={settings} />}

      <header className="shelf-head">
        <h1>Decks</h1>
        <div className="shelf-tools">
          <button className="btn btn-shell" aria-haspopup="dialog" onClick={() => setAddingDeck(true)} disabled={!!reading || !decks}>
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="M10 4v12M4 10h12" />
            </svg>
            Add deck
          </button>
        </div>
        <input ref={fileInput} type="file" accept=".apkg,.json" hidden onChange={(e) => upload(e.target.files?.[0])} />
      </header>

      <Dialog open={showHelp} onClose={() => setShowHelp(false)} label="Help center">
        <Help onClose={() => setShowHelp(false)} />
      </Dialog>
      <Dialog open={askShared && !!decks} onClose={() => setAskShared(false)} label="Add this deck?">
        {shared && (
          <section className="label">
            <div className="band band-ink" style={{ background: DECK_COLORS[shared.color ?? "Black"] }}>
              <h2 className="band-state">Shared with you</h2>
              <span className="band-no">
                {shared.cards.length} <small>{shared.cards.length === 1 ? "card" : "cards"}</small>
              </span>
            </div>
            <div className="dialog-body">
              <p>
                Add <b>{shared.name}</b> to your decks?
              </p>
              <div className="dialog-actions">
                <button
                  className="btn btn-ink"
                  data-focus
                  onClick={async () => {
                    setAskShared(false);
                    try {
                      await saveDeck(shared);
                      setDecks((d) => [...(d ?? []), shared]);
                      go(`deck=${encodeURIComponent(shared.id)}`);
                    } catch {
                      setError("The deck could not be added. This device may be out of space.");
                    }
                  }}
                >
                  Add deck
                </button>
                <button className="btn btn-line" onClick={() => setAskShared(false)}>
                  Not now
                </button>
              </div>
            </div>
          </section>
        )}
      </Dialog>
      <Dialog open={addingDeck} onClose={() => setAddingDeck(false)} label="Add deck">
        <section className="label">
          <div className="band band-ink">
            <h2 className="band-state">Add deck</h2>
          </div>
          <form
            className="dialog-body"
            onSubmit={async (e) => {
              e.preventDefault();
              if (!deckName.trim()) return;
              setAddingDeck(false);
              try {
                const deck = await createDeck(deckName.trim());
                setDecks((d) => [...(d ?? []), deck]);
                setDeckName("");
                go(`deck=${encodeURIComponent(deck.id)}`);
              } catch {
                setError("The deck could not be created. This device may be out of space.");
              }
            }}
          >
            <label className="field">
              New deck name
              <input type="text" value={deckName} maxLength={60} data-focus onChange={(e) => setDeckName(e.target.value)} />
            </label>
            <div className="dialog-actions">
              <button className="btn btn-ink" type="submit" disabled={!deckName.trim()}>
                Create
              </button>
              <button
                className="btn btn-line"
                type="button"
                onClick={() => {
                  fileInput.current?.click();
                  setAddingDeck(false);
                }}
              >
                Import a file
              </button>
            </div>
          </form>
        </section>
      </Dialog>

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
                <ToggleGroup className="seg" aria-label="Card text size" value={[settings.textSize]} onValueChange={(v) => v[0] && change({ textSize: v[0] as Settings["textSize"] })}>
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
                <Switch.Root className="switch" checked={settings.newPerDay >= NO_LIMIT} onCheckedChange={(on) => change({ newPerDay: on ? NO_LIMIT : 20 })}>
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
                    onChange={(e) => change({ newPerDay: Math.max(0, Math.min(200, Math.round(Number(e.target.value)) || 0)) })}
                  />
                </label>
              )}
              <label className="row">
                <span className="row-text">
                  Shuffle new cards
                  <small>Instead of following the reviewer&apos;s order</small>
                </span>
                <Switch.Root className="switch" checked={settings.shuffleNew} onCheckedChange={(on) => change({ shuffleNew: on })}>
                  <Switch.Thumb className="switch-thumb" />
                </Switch.Root>
              </label>
              <label className="row">
                <span className="row-text">
                  Shuffle answer options
                  <small>Options that point at each other, like &ldquo;All of the above&rdquo;, keep their order</small>
                </span>
                <Switch.Root className="switch" checked={settings.shuffleOptions} onCheckedChange={(on) => change({ shuffleOptions: on })}>
                  <Switch.Thumb className="switch-thumb" />
                </Switch.Root>
              </label>
            </div>
            <button className="btn btn-ink" onClick={() => setShowSettings(false)}>
              Done
            </button>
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

      <p className="shelf-note">Write your own deck, or import one from Anki (.apkg) or a classmate. Decks and progress stay on this device.</p>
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
     {/* The whole label opens the deck; its own buttons keep their jobs, and "See progress" is the keyboard way in. */}
     <article className="label deck" style={{ "--deck": DECK_COLORS[deck.color ?? ""] } as React.CSSProperties} onClick={(e) => !(e.target as HTMLElement).closest("button") && onOpen("")}>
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
            <p className="deck-status">{deck.cards.length ? "Nothing due today. Come back tomorrow." : "No cards yet. Open the deck to write some."}</p>
          )}
          <button className="btn btn-line" onClick={() => onOpen("")}>
            See progress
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

/** One of these, picked at random, sits on the greeting each time the shelf opens: lines about learning,
    repetition and keeping at it. Only ones with a documented source, and short enough for a phone. */
const QUOTES = [
  ["Repetition is the mother of learning.", "Latin proverb"],
  ["The roots of education are bitter, but the fruit is sweet.", "Aristotle"],
  ["Well begun is half done.", "Aristotle"],
  ["Chance favours the prepared mind.", "Louis Pasteur"],
  ["Life is short, the art long.", "Hippocrates"],
  ["While we teach, we learn.", "Seneca"],
  ["Learning never exhausts the mind.", "Leonardo da Vinci"],
  ["The mind is not a vessel to be filled, but a fire to be kindled.", "Plutarch"],
  ["It is impossible for a man to learn what he thinks he already knows.", "Epictetus"],
  ["I have no special talent. I am only passionately curious.", "Albert Einstein"],
  ["I was taught that the way of progress was neither swift nor easy.", "Marie Curie"],
  ["I never gave or took any excuse.", "Florence Nightingale"],
  ["Success is the sum of small efforts, repeated day in and day out.", "Robert Collier"],
  ["Little strokes fell great oaks.", "Benjamin Franklin"],
  ["Great works are performed not by strength but by perseverance.", "Samuel Johnson"],
  ["The journey of a thousand miles begins with a single step.", "Lao Tzu"],
  ["Fall seven times, stand up eight.", "Japanese proverb"],
  ["Nothing will work unless you do.", "Maya Angelou"],
  ["Try again. Fail again. Fail better.", "Samuel Beckett"],
];

/** The top of the shelf: a greeting, how much is waiting, and a line to study by. */
function Hello({ decks, settings }: { decks: Deck[] | null; settings: Settings }) {
  // Read once on mount: the shelf remounts whenever a study session ends.
  const [now] = useState(() => {
    const hour = new Date().getHours();
    return {
      greeting: hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening",
      total: (decks ?? []).reduce((n, deck) => n + today(deck, settings).total, 0),
      quote: QUOTES[Math.floor(Math.random() * QUOTES.length)],
    };
  });
  const { total } = now;

  return (
    <section className="hello" aria-label="Today">
        <p className="hello-title">{now.greeting}</p>
        <p className="hello-line">
          {total > 0 ? (
            <>
              <b>{total}</b> {total === 1 ? "card" : "cards"}
              {decks && decks.length > 1 ? ` in ${decks.length} decks` : ""}. Study well.
            </>
          ) : !decks ? (
            "Just a moment."
          ) : decks.length === 0 ? (
            "Add a deck to start."
          ) : (
            "All done for today."
          )}
        </p>
        <p className="hello-quote">
          &ldquo;{now.quote[0]}&rdquo; <span>{now.quote[1]}</span>
        </p>
        {/* Clips the hand at the panel's foot but lets it rise past the top edge. */}
        <div className="fan-wrap">
          <Fan />
        </div>
    </section>
  );
}
