// Keeps the app opening with no internet. Decks and progress are already on the device (lib/store.ts).
// One cache for every version: savePage() prunes it when a deploy changes the page, so it needs no renaming.
const CACHE = "flashcardx";
const STATIC = "/_next/static/";
// Same URL when the content changes, so the network goes first. The .apkg decks are left out: once read they live in IndexedDB.
const FILES = [
  "/decks/manifest.json",
  "/sqljs/sql-wasm.js",
  "/sqljs/sql-wasm.wasm",
  "/manifest.webmanifest",
  "/logo.svg",
  "/apple-icon.png",
  "/icon-192.png",
  "/icon-512.png",
];

// A login page or an error must never be stored in place of a file.
const usable = (res) => res.ok && !res.redirected;
const lookup = (cache, key) => cache.match(key, { ignoreVary: true });
const staticFiles = (html) => [...new Set(html.match(/\/_next\/static\/[^"'\\\s)<>]+/g))];

async function add(cache, path) {
  const res = await fetch(path);
  if (!usable(res)) throw new Error(`Could not cache ${path}`);
  await cache.put(path, res);
}

/** Store the page after the files it needs, so the stored page can always start. */
async function savePage(res) {
  const cache = await caches.open(CACHE);
  const files = staticFiles(await res.clone().text());
  if (!usable(res) || !files.length) throw new Error("Not the app's page");
  await Promise.all(files.map(async (f) => (await lookup(cache, f)) || add(cache, f)));
  const old = await lookup(cache, "/");
  const before = old ? staticFiles(await old.text()) : files;
  await cache.put("/", res);
  if (before.join() === files.join()) return;
  // A tab still open on the previous version keeps its files until the deploy after this one.
  const keep = new Set([...files, ...before]);
  for (const req of await cache.keys()) {
    const { pathname } = new URL(req.url);
    if (pathname.startsWith(STATIC) && !keep.has(pathname)) await cache.delete(req);
  }
}

// The first visit loads its files before this worker is in charge, so they are fetched again here.
self.addEventListener("install", (e) => {
  self.skipWaiting();
  e.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      await Promise.all([savePage(await fetch("/")), ...FILES.map((f) => add(cache, f))]);
    })(),
  );
});
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("fetch", (e) => {
  const { request } = e;
  const { origin, pathname } = new URL(request.url);
  if (request.method !== "GET" || origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    if (pathname === "/") e.respondWith(fromNetwork(e, "/", savePage));
  } else if (pathname.startsWith(STATIC)) {
    e.respondWith(fromCache(e, pathname));
  } else if (FILES.includes(pathname)) {
    e.respondWith(fromNetwork(e, pathname, async (res) => (await caches.open(CACHE)).put(pathname, res)));
  }
});

// shortcut: a connection that hangs waits for the browser to give up, add a timeout if weak signal feels slow.
async function fromNetwork(e, key, save) {
  try {
    const res = await fetch(e.request);
    // Saving is a bonus: a failure leaves the last good copy in place.
    if (usable(res)) e.waitUntil(save(res.clone()).catch(() => {}));
    return res;
  } catch (err) {
    const hit = await lookup(await caches.open(CACHE), key);
    if (hit) return hit;
    throw err;
  }
}

async function fromCache(e, key) {
  const cache = await caches.open(CACHE);
  const hit = await lookup(cache, key);
  if (hit) return hit;
  const res = await fetch(e.request);
  if (usable(res)) e.waitUntil(cache.put(key, res.clone()).catch(() => {}));
  return res;
}
