"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { useTheme } from "next-themes";
import type { Deck } from "@/lib/apkg";
import { unpackLink } from "@/lib/share";
import { createDeck, deleteDeck, editDeck, importFile, listDecks, loadFolders, loadSettings, saveDeck, saveFolders, saveSettings, syncBuiltIn, updateDeck, type Settings } from "@/lib/store";
import Browse from "./deck/browse";
import DeckPage from "./deck/deck-page";
import Review from "./study/review";
import { Help } from "./home/help";
import Study from "./study/study";
import { DeckLabel } from "./home/deck-label";
import { AddDeck } from "./home/add-deck";
import { Folder } from "./home/folder";
import { FolderForm } from "./home/folder-form";
import { FolderPage } from "./home/folder-page";
import { Greeting } from "./home/greeting";
import { SettingsPanel } from "./home/settings";
import { SharedDeck } from "./home/shared-deck";
import { Pipette, Quiet } from "./illustrations/scenes";
import { Dialog } from "./ui/dialog";
import { Mark, Wordmark } from "./ui/logo";
// Last: it adjusts what the styles above set.
import "./home/home.css";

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
  const [folderColors, setFolderColors] = useState<Record<string, string>>({});
  const [showSettings, setShowSettings] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [addingDeck, setAddingDeck] = useState(false);
  const [addingFolder, setAddingFolder] = useState(false);
  // The folder an import was asked for, kept while the file picker is open.
  const importInto = useRef("");
  const { resolvedTheme } = useTheme();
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
        setFolderColors(loadFolders());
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

  // Starts from what is stored: another tab, or an import that took a while, may have changed it.
  function keepFolders(change: (folders: Record<string, string>) => Record<string, string>) {
    const next = change(loadFolders());
    saveFolders(next);
    setFolderColors(next);
  }

  async function upload(file: File | undefined) {
    if (!file) return;
    setError(null);
    setReading(file.name);
    try {
      const added = await importFile(file);
      const into = importInto.current;
      const deck = into ? await updateDeck(added.id, (d) => ({ ...d, folder: into })) : added;
      if (into) keepFolders((all) => ({ [into]: "Black", ...all }));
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
  const folders = [...new Set([...Object.keys(folderColors), ...(decks?.flatMap((d) => d.folder ?? []) ?? [])])].sort((a, b) => a.localeCompare(b));
  const open = decks?.find((d) => d.id === params.get("deck"));
  if (open) {
    const home = `deck=${encodeURIComponent(open.id)}`;
    const mode = params.get("mode");
    const saveCards = async (change: (cards: Deck["cards"]) => Deck["cards"]) => {
      const next = await updateDeck(open.id, (d) => ({ ...d, cards: change(d.cards) }));
      setDecks((d) => d?.map((x) => (x.id === next.id ? next : x)) ?? null);
      return next;
    };
    if (mode === "study") return <Study key={open.id} deck={open} limit={Math.floor(Number(params.get("n"))) || undefined} onExit={() => leave(home)} />;
    if (mode === "browse") return <Browse key={open.id} deck={open} onCards={saveCards} onExit={() => leave(home)} />;
    if (mode === "review") return <Review key={search} deck={open} params={params} onExit={() => leave(home)} />;
    return (
      <DeckPage
        key={open.id}
        deck={open}
        folders={folders}
        onBack={() => leave("")}
        onOpen={(query) => go(`${home}&${query}`)}
        onCards={saveCards}
        onEdit={async (name, color, folder) => {
          const next = await editDeck(open.id, name, color, folder);
          if (folder) keepFolders((all) => ({ [folder]: "Black", ...all }));
          setDecks((d) => d?.map((x) => (x.id === next.id ? next : x)) ?? null);
        }}
      />
    );
  }

  const label = (deck: Deck, index: number) =>
    settings && (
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
    );

  const folder = folders.find((f) => f === params.get("folder"));
  // What the home page and a folder both show.
  const problem = error && (
    <p className="notice" role="alert">
      {error}
    </p>
  );
  const loading = (!decks || reading) && !error && (
    <li className="label deck is-loading" aria-busy="true">
      <div className="band band-ink">
        <span className="band-name">{reading ?? "Getting your decks ready"}</span>
      </div>
      <div className="deck-body">
        <Quiet art={<Pipette />}>{reading ? "Reading the cards and images…" : "This takes a few seconds the first time."}</Quiet>
      </div>
    </li>
  );
  const adding = (
    <>
      <input ref={fileInput} type="file" accept=".apkg,.json" hidden onChange={(e) => upload(e.target.files?.[0])} />
      <Dialog open={addingDeck} onClose={() => setAddingDeck(false)} label="Add deck">
        <AddDeck
          folders={folders}
          inside={folder ?? ""}
          onCreate={async (name, into) => {
            setAddingDeck(false);
            try {
              const deck = await createDeck(name, into || undefined);
              if (into) keepFolders((all) => ({ [into]: "Black", ...all }));
              setDecks((d) => [...(d ?? []), deck]);
              go(`deck=${encodeURIComponent(deck.id)}`);
            } catch {
              setError("The deck could not be created. This device may be out of space.");
            }
          }}
          onImport={(into) => {
            importInto.current = into;
            fileInput.current?.click();
            setAddingDeck(false);
          }}
        />
      </Dialog>
    </>
  );

  if (folder) {
    const inside = decks!.filter((d) => d.folder === folder);
    // Move every deck in it: to its new name, or out.
    const move = async (to: string | undefined) => {
      const results = await Promise.allSettled(inside.map((d) => updateDeck(d.id, (now) => ({ ...now, folder: to }))));
      // One that failed (deleted in another tab, say) stays as it was.
      const moved = results.flatMap((r) => (r.status === "fulfilled" ? [r.value] : []));
      setDecks((all) => all?.map((d) => moved.find((m) => m.id === d.id) ?? d) ?? null);
    };
    const without = (all: Record<string, string>) => Object.fromEntries(Object.entries(all).filter(([name]) => name !== folder));
    return (
      <FolderPage
        name={folder}
        color={folderColors[folder]}
        taken={folders.filter((f) => f !== folder)}
        empty={!inside.length && !reading}
        onBack={() => leave("")}
        onAdd={() => setAddingDeck(true)}
        onEdit={async (name, color) => {
          if (name !== folder) {
            await move(name);
            // Same screen under its new name, so Back still goes home.
            window.history.replaceState(window.history.state, "", `?folder=${encodeURIComponent(name)}`);
            window.dispatchEvent(new PopStateEvent("popstate"));
          }
          keepFolders((all) => ({ ...without(all), [name]: color }));
        }}
        onDelete={async () => {
          await move(undefined);
          keepFolders(without);
          leave("");
        }}
      >
        {problem}
        <ul className="shelf-list">
          {inside.map(label)}
          {loading}
        </ul>
        {adding}
      </FolderPage>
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
      {settings && <Greeting key={`${decks?.length ?? "loading"}:${settings.newPerDay}`} decks={decks} settings={settings} />}

      <header className="shelf-head">
        <h1>Decks</h1>
        <div className="shelf-tools">
          <button className="btn btn-shell icon-on-phone" aria-haspopup="dialog" aria-label="Add folder" onClick={() => setAddingFolder(true)} disabled={!decks}>
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="M2.5 15.5v-11h5l2 2.5h8v8.5zM10 9v4.5M7.75 11.25h4.5" />
            </svg>
            <span>Add folder</span>
          </button>
          <button className="btn btn-shell" aria-haspopup="dialog" onClick={() => setAddingDeck(true)} disabled={!!reading || !decks}>
            <svg viewBox="0 0 20 20" aria-hidden="true">
              <path d="M10 4v12M4 10h12" />
            </svg>
            Add deck
          </button>
        </div>
      </header>

      <Dialog open={showHelp} onClose={() => setShowHelp(false)} label="Help center">
        <Help onClose={() => setShowHelp(false)} />
      </Dialog>
      <Dialog open={askShared && !!decks} onClose={() => setAskShared(false)} label="Add this deck?">
        {shared && (
          <SharedDeck
            deck={shared}
            onClose={() => setAskShared(false)}
            onAdd={async () => {
              setAskShared(false);
              try {
                await saveDeck(shared);
                setDecks((d) => [...(d ?? []), shared]);
                go(`deck=${encodeURIComponent(shared.id)}`);
              } catch {
                setError("The deck could not be added. This device may be out of space.");
              }
            }}
          />
        )}
      </Dialog>
      {adding}
      <Dialog open={addingFolder} onClose={() => setAddingFolder(false)} label="Add folder">
        <FolderForm
          title="Add folder"
          save="Create"
          onClose={() => setAddingFolder(false)}
          onSave={(name, color) => {
            setAddingFolder(false);
            // A name already in use opens that folder as it is.
            keepFolders((all) => ({ [name]: color, ...all }));
            go(`folder=${encodeURIComponent(name)}`);
          }}
        />
      </Dialog>

      {problem}

      {settings && (
        <Dialog open={showSettings} onClose={() => setShowSettings(false)} label="Settings">
          <SettingsPanel settings={settings} onChange={change} onClose={() => setShowSettings(false)} />
        </Dialog>
      )}

      <ul className="shelf-list">
        {settings &&
          folders.map((name, index) => (
            <Folder key={`${name}:${settings.newPerDay}:${decks!.filter((d) => d.folder === name).length}`} name={name} color={folderColors[name]} index={index} decks={decks!.filter((d) => d.folder === name)} settings={settings} onOpen={() => go(`folder=${encodeURIComponent(name)}`)} />
          ))}
        {decks?.filter((d) => !d.folder).map((deck, i) => label(deck, folders.length + i))}
        {loading}
      </ul>

      <p className="shelf-note">Write your own deck, or import one from Anki (.apkg) or a classmate. Decks and progress stay on this device.</p>
    </main>
  );
}
