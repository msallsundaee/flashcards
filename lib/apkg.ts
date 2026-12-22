// Reads an Anki .apkg (a zip holding a SQLite collection plus media) into a Deck, in the browser.
import { unzipSync, strFromU8 } from "fflate";

export type Option = { key: string; html: string };
export type Card = {
  id: string;
  front: string;
  back: string;
  /** Present when the card is multiple choice in this app's own format: tap-to-answer is possible. */
  quiz?: { prompt: string; options: Option[]; answers: string[]; /** Worked solution or note shown after answering. */ extra: string; source: string };
  /** What the user typed, on a card written in the app; front, back and quiz are built from it. */
  own?: { q: string; a: string; others: string[]; /** A data URL, shown under the question. */ image?: string };
};
export type Deck = { id: string; name: string; cards: Card[]; builtIn: boolean; version?: number; renamed?: boolean; /** A key of DECK_COLORS; none means ink. */ color?: string; /** The home page folder it is in. */ folder?: string };

type SqlDb = { exec(sql: string): { values: unknown[][] }[]; close(): void };
declare global {
  interface Window {
    initSqlJs?: (cfg: { locateFile: (f: string) => string }) => Promise<{ Database: new (data: Uint8Array) => SqlDb }>;
  }
}

let sqlReady: ReturnType<NonNullable<Window["initSqlJs"]>> | undefined;
function loadSql() {
  // sql.js is served from /public instead of bundled: its loader probes for Node's fs, which breaks bundling.
  sqlReady ??= new Promise<void>((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "/sqljs/sql-wasm.js";
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("Could not load the deck reader. Check your connection and try again."));
    document.head.append(s);
  }).then(() => window.initSqlJs!({ locateFile: (f) => `/sqljs/${f}` }));
  return sqlReady;
}

const MIME: Record<string, string> = { png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", gif: "image/gif", webp: "image/webp", svg: "image/svg+xml" };

// Card HTML comes from a file anyone could have made, so only plain formatting gets through. Dropped whole: code, foreign
// content, and tags whose inside a second parse reads differently, which is how hidden scripts get past a filter.
const DROP = "script,style,iframe,object,embed,link,meta,base,svg,math,template,noscript,noembed,noframes,xmp,plaintext,textarea,select,title,audio,video,input,button";
const TAGS = new Set("a abbr b big blockquote br caption center code col colgroup dd del div dl dt em figcaption figure font h1 h2 h3 h4 h5 h6 hr i img ins kbd li mark ol p pre q rp rt ruby s section small span strike strong sub sup table tbody td tfoot th thead tr tt u ul var wbr".split(" "));
const ATTRS = new Set("class src alt href title colspan rowspan width height align valign color dir lang start value".split(" "));

/** Keep a card's formatting, drop anything that can run code or restyle the app, and inline the deck's own images. */
export function cleanHtml(html: string, media: (name: string) => string | undefined): string {
  const doc = new DOMParser().parseFromString(html.replace(/\[sound:[^\]]*\]/g, ""), "text/html");
  doc.querySelectorAll(DROP).forEach((el) => el.remove());
  const notes = doc.createTreeWalker(doc.body, NodeFilter.SHOW_COMMENT);
  const comments: Node[] = [];
  while (notes.nextNode()) comments.push(notes.currentNode);
  comments.forEach((c) => c.parentNode?.removeChild(c));
  doc.body.querySelectorAll("*").forEach((el) => {
    // An unknown tag goes, its text stays.
    if (!TAGS.has(el.localName)) return el.replaceWith(...el.childNodes);
    for (const a of [...el.attributes]) {
      if (!ATTRS.has(a.name) || (a.name === "href" && !/^(https?:|mailto:)/i.test(a.value)) || (a.name === "src" && el.localName !== "img")) el.removeAttribute(a.name);
    }
    if (el instanceof HTMLImageElement) {
      const src = el.getAttribute("src") ?? "";
      if (!/^(https?:|data:image\/)/i.test(src)) {
        const url = media(decodeURIComponent(src));
        if (url) el.setAttribute("src", url);
        else el.remove();
      }
      el.setAttribute("alt", el.getAttribute("alt") ?? "");
    }
  });
  return doc.body.innerHTML;
}

/** Fill an Anki card template with a note's fields. Covers plain fields, conditionals, FrontSide and cloze. */
function renderTemplate(tpl: string, fields: Record<string, string>, front: string | null, clozeNo: number): string {
  let out = tpl;
  for (let i = 0; i < 5; i++) {
    out = out.replace(/\{\{([#^])([^}]+)\}\}([\s\S]*?)\{\{\/\2\}\}/g, (_, kind, name, body) =>
      (fields[name.trim()] ?? "").trim() !== "" === (kind === "#") ? body : "",
    );
  }
  return out.replace(/\{\{([^}]+)\}\}/g, (_, tag: string) => {
    if (tag.trim() === "FrontSide") return front ?? "";
    const parts = tag.split(":").map((p) => p.trim());
    const value = fields[parts[parts.length - 1]] ?? "";
    if (parts[0] === "type") return "";
    if (parts[0] !== "cloze") return value;
    return value.replace(/\{\{c(\d+)::([\s\S]*?)(?:::([\s\S]*?))?\}\}/g, (_m, n, text, hint) =>
      Number(n) !== clozeNo ? text : front === null ? `<b class="cloze">[${hint ?? "..."}]</b>` : `<b class="cloze">${text}</b>`,
    );
  });
}

/** Cards built by this project's converter list options as <ol class="opts"> and the answer as .ans > b. */
function toQuiz(front: string, back: string): Card["quiz"] {
  const f = new DOMParser().parseFromString(front, "text/html");
  const list = f.querySelector("ol.opts");
  const b = new DOMParser().parseFromString(back, "text/html");
  const letter = (el: Element) => el.querySelector("b")?.textContent?.replace(".", "").trim().toLowerCase() ?? "";
  const answers = [...b.querySelectorAll(".ans")].map(letter);
  if (!list || !answers.length) return undefined;
  const options = [...list.querySelectorAll(":scope > li")].map((li) => {
    const key = letter(li);
    li.querySelector("b")?.remove();
    return { key, html: li.innerHTML.trim() };
  });
  if (options.length < 2 || !answers.every((a) => options.some((o) => o.key === a))) return undefined;
  list.remove();
  b.querySelectorAll(".ans").forEach((el) => el.remove());
  // The converter ends the back with a plain source line ("CC1 · Q12").
  const last = b.body.lastElementChild;
  const source = last && !last.className && !last.querySelector("img") ? (last.textContent ?? "") : "";
  if (source) last!.remove();
  return { prompt: f.body.innerHTML, options, answers, extra: b.body.innerHTML.trim(), source };
}

export async function readApkg(data: ArrayBuffer, id: string, builtIn: boolean, fallbackName: string): Promise<Deck> {
  let files: Record<string, Uint8Array>;
  try {
    files = unzipSync(new Uint8Array(data));
  } catch {
    throw new Error("That file is not a readable .apkg deck.");
  }
  const col = files["collection.anki21"] ?? files["collection.anki2"];
  if (!col) throw new Error("That file is not an Anki deck (.apkg).");
  // shortcut: Anki's newer export (zstd-compressed collection.anki21b, protobuf media list) is not read; add fzstd + a protobuf reader if needed.
  if (files["collection.anki21b"]) {
    throw new Error("This deck uses Anki's newer file format. In Anki, export it again with “Support older Anki versions” ticked, then upload that file.");
  }

  const names: Record<string, string> = JSON.parse(strFromU8(files["media"] ?? new Uint8Array([123, 125])));
  const byName = Object.fromEntries(Object.entries(names).map(([num, name]) => [name, num]));
  const urls: Record<string, string | undefined> = {};
  // Images are inlined as data URLs, and only the ones a card actually uses.
  const media = (name: string) => {
    const bytes = files[byName[name]];
    const mime = MIME[name.split(".").pop()?.toLowerCase() ?? ""];
    if (!bytes || !mime) return undefined;
    if (!urls[name]) {
      let bin = "";
      for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
      urls[name] = `data:${mime};base64,${btoa(bin)}`;
    }
    return urls[name];
  };

  const SQL = await loadSql();
  const db = new SQL.Database(col);
  try {
    const [modelsJson, decksJson] = db.exec("select models, decks from col")[0].values[0] as [string, string];
    const models = JSON.parse(modelsJson) as Record<string, { type: number; flds: { name: string }[]; tmpls: { qfmt: string; afmt: string }[] }>;
    const deckNames = JSON.parse(decksJson) as Record<string, { name: string }>;
    const rows = db.exec("select c.id, c.ord, c.did, n.mid, n.flds from cards c join notes n on n.id = c.nid order by c.due, c.id")[0]?.values ?? [];
    if (!rows.length) throw new Error("This deck has no cards.");

    const cards = rows.map(([cid, ord, , mid, flds]) => {
      const model = models[String(mid)];
      const values = String(flds).split("\x1f");
      const fields = Object.fromEntries(model.flds.map((f, i) => [f.name, values[i] ?? ""]));
      const tpl = model.tmpls[model.type === 1 ? 0 : Number(ord)] ?? model.tmpls[0];
      const clozeNo = Number(ord) + 1;
      const front = cleanHtml(renderTemplate(tpl.qfmt, fields, null, clozeNo), media);
      const back = cleanHtml(renderTemplate(tpl.afmt.replace(/\{\{FrontSide\}\}/g, ""), fields, "", clozeNo).replace(/<hr[^>]*id="?answer"?[^>]*>/i, ""), media);
      return { id: String(cid), front, back, quiz: toQuiz(front, back) } satisfies Card;
    });
    const name = deckNames[String(rows[0][2])]?.name.split("::").pop() ?? fallbackName;
    return { id, name: name === "Default" ? fallbackName : name, cards, builtIn };
  } finally {
    db.close();
  }
}
