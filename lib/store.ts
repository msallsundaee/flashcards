// Decks (cards + images) live in IndexedDB; review progress is small and lives in localStorage.
import { cleanHtml, readApkg, type Deck } from "./apkg";
import type { Edits, Misses } from "./cards";
import { unpackDeck } from "./share";
import { pickNext, type Progress } from "./srs";

function db(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open("flashcards", 1);
    open.onupgradeneeded = () => open.result.createObjectStore("decks", { keyPath: "id" });
    open.onsuccess = () => resolve(open.result);
    open.onerror = () => reject(open.error);
  });
}

async function tx<T>(mode: IDBTransactionMode, run: (s: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const d = await db();
  return new Promise((resolve, reject) => {
    const t = d.transaction("decks", mode);
    const req = run(t.objectStore("decks"));
    // Only a finished transaction is saved: a full device can still refuse it after the request succeeds.
    t.oncomplete = () => resolve(req.result);
    t.onabort = () => reject(t.error);
  });
}

export const listDecks = () => tx<Deck[]>("readonly", (s) => s.getAll());
export const saveDeck = (deck: Deck) => tx("readwrite", (s) => s.put(deck));

export async function deleteDeck(id: string) {
  await tx("readwrite", (s) => s.delete(id));
  resetProgress(id);
  localStorage.removeItem(`edits:${id}`);
}

/** Forget how one deck has been studied: its schedule, its misses and today's counts. Notes, flags and edits stay. */
export function resetProgress(id: string) {
  for (const key of Object.keys(localStorage)) {
    if ([`progress:${id}`, `misses:${id}`].includes(key) || key.startsWith(`new:${id}:`)) localStorage.removeItem(key);
  }
}

/** Import the decks that ship with the app (public/decks/manifest.json) if missing or outdated. */
export async function syncBuiltIn(have: Deck[]): Promise<Deck[]> {
  const manifest: { id: string; name: string; file: string; version: number }[] = await (await fetch("/decks/manifest.json")).json();
  const out = have.filter((d) => !d.builtIn || manifest.some((m) => m.id === d.id));
  for (const m of manifest) {
    if (out.some((d) => d.id === m.id && d.version === m.version)) continue;
    const res = await fetch(`/decks/${m.file}`);
    if (!res.ok) throw new Error(`Could not load the ${m.name} deck.`);
    const fresh = await readApkg(await res.arrayBuffer(), m.id, true, m.name);
    // Read again after the download: the user may have added a card meanwhile.
    const old = (await listDecks()).find((d) => d.id === m.id);
    // A name the user gave the deck, and cards they wrote in it, survive a new version of its cards.
    const deck = { ...fresh, cards: [...fresh.cards, ...(old?.cards.filter((c) => c.own) ?? [])], name: old?.renamed ? old.name : m.name, renamed: old?.renamed, color: old?.color, folder: old?.folder, version: m.version };
    await saveDeck(deck);
    out.splice(0, out.length, ...out.filter((d) => d.id !== m.id), deck);
  }
  for (const gone of have.filter((d) => !out.includes(d) && !out.some((o) => o.id === d.id))) await deleteDeck(gone.id);
  return (await listDecks()).sort((a, b) => Number(b.builtIn) - Number(a.builtIn) || a.name.localeCompare(b.name));
}

/** Change a deck as it is stored now, not as this tab last saw it: another tab may have added cards since. */
export async function updateDeck(id: string, change: (deck: Deck) => Deck): Promise<Deck> {
  const d = await db();
  return new Promise((resolve, reject) => {
    const t = d.transaction("decks", "readwrite");
    const store = t.objectStore("decks");
    const got: IDBRequest<Deck | undefined> = store.get(id);
    let next: Deck;
    got.onsuccess = () => {
      if (!got.result) return t.abort();
      next = change(got.result);
      store.put(next);
    };
    t.oncomplete = () => resolve(next);
    t.onabort = () => reject(t.error ?? new Error("That deck is no longer on this device."));
  });
}

export const editDeck = (id: string, name: string, color: string | undefined, folder: string | undefined) =>
  updateDeck(id, (deck) => ({ ...deck, name, color, folder, renamed: deck.renamed || name !== deck.name }));

/** An empty deck to write cards in. */
export async function createDeck(name: string, folder?: string): Promise<Deck> {
  const deck: Deck = { id: `up-${Date.now()}`, name, cards: [], builtIn: false, folder };
  await saveDeck(deck);
  return deck;
}

export async function importFile(file: File): Promise<Deck> {
  if (file.size > 300 * 1024 * 1024) throw new Error("That file is over 300 MB, too large to load in the browser.");
  const id = `up-${Date.now()}`;
  const data = await file.arrayBuffer();
  // An .apkg is a zip and starts with "PK"; anything else can only be a deck shared from this app.
  const zip = new Uint8Array(data)[0] === 0x50;
  const deck = zip ? await readApkg(data, id, false, file.name.replace(/\.apkg$/i, "")) : unpackDeck(new TextDecoder().decode(data), id, (html) => cleanHtml(html, () => undefined));
  await saveDeck(deck);
  return deck;
}

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? { ...fallback, ...JSON.parse(raw) } : fallback;
  } catch {
    return fallback;
  }
}
const write = (key: string, value: unknown) => localStorage.setItem(key, JSON.stringify(value));

export const loadProgress = (deckId: string) => read<Progress>(`progress:${deckId}`, {});
export const saveProgress = (deckId: string, p: Progress) => write(`progress:${deckId}`, p);
export const loadMisses = (deckId: string) => read<Misses>(`misses:${deckId}`, {});
export const saveMisses = (deckId: string, m: Misses) => write(`misses:${deckId}`, m);
export const loadEdits = (deckId: string) => read<Edits>(`edits:${deckId}`, {});
export const saveEdits = (deckId: string, e: Edits) => write(`edits:${deckId}`, e);

// New cards are capped per day so a 458-card deck does not arrive all at once.
export type Settings = { newPerDay: number; shuffleNew: boolean; shuffleOptions: boolean; textSize: "s" | "m" | "l" };
/** newPerDay at or above this means no daily limit, which is the default: every card is ready to study. */
export const NO_LIMIT = 9999;
export const DEFAULT_SETTINGS: Settings = { newPerDay: NO_LIMIT, shuffleNew: false, shuffleOptions: false, textSize: "m" };
export const loadSettings = () => read<Settings>("settings", DEFAULT_SETTINGS);
export const saveSettings = (s: Settings) => write("settings", s);
/** The last "cards this session" choice on a deck page, so it does not have to be picked again. */
export const loadSession = () => read("session", { choice: "all", size: "" });
export const saveSession = (v: { choice: string; size: string }) => write("session", v);
/** Every folder, empty ones too: its name to a key of DECK_COLORS. */
export const loadFolders = () => read<Record<string, string>>("folder-colors", {});
export const saveFolders = (v: Record<string, string>) => write("folder-colors", v);
const dayKey = (deckId: string) => `new:${deckId}:${new Date().toDateString()}`;
/** New cards started today, and the extra allowance the user asked for today. */
export const newToday = (deckId: string) => read(dayKey(deckId), { seen: 0, extra: 0 });
export const saveNewToday = (deckId: string, v: { seen: number; extra: number }) => write(dayKey(deckId), v);

/** Allow `more` further new cards today, whatever the daily limit and today's count are. */
export function allowMore(deckId: string, more: number, settings: Settings = loadSettings()) {
  const day = newToday(deckId);
  const next = { ...day, extra: Math.max(day.extra, day.seen - settings.newPerDay) + more };
  saveNewToday(deckId, next);
  return next;
}

/** Lift today's new-card limit for one deck, so every card not yet started can be studied now. */
export function studyAllToday(deck: Deck) {
  const day = newToday(deck.id);
  const next = { ...day, extra: Math.max(day.extra, deck.cards.length) };
  saveNewToday(deck.id, next);
  return next;
}

/** What a deck has waiting today: the tally, how many more new cards could be added, and the saved state behind it. */
export function today(deck: Deck, settings: Settings = loadSettings()) {
  const day = newToday(deck.id);
  const progress = loadProgress(deck.id);
  const ids = deck.cards.map((c) => c.id);
  const { counts } = pickNext(ids, progress, Date.now(), settings.newPerDay + day.extra - day.seen);
  const unseen = ids.filter((id) => !progress[id]).length;
  return { counts, total: counts.fresh + counts.learning + counts.due, more: Math.min(settings.newPerDay || 20, unseen), unseen, day, progress, ids };
}
