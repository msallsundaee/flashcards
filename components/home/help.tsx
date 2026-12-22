"use client";

import "./help.css";
import { useState, type ReactNode } from "react";
import { Toggle } from "@base-ui/react/toggle";
import { ToggleGroup } from "@base-ui/react/toggle-group";
import { Fan } from "../illustrations/fan";

type Topic = { title: string; icon: string; body: ReactNode };

/** Rows that carry the app's own colours, so the manual looks like the screen it explains. */
function Key({ rows }: { rows: [tone: string, name: string, text: string][] }) {
  return (
    <dl className="help-key">
      {rows.map(([tone, name, text]) => (
        <div key={name}>
          <dt data-tone={tone}>{name}</dt>
          <dd>{text}</dd>
        </div>
      ))}
    </dl>
  );
}

// The manual. Keep it in step with the app: a changed feature changes its answer here.
const TABS: Record<string, Topic[]> = {
  Study: [
    {
      title: "Start studying",
      icon: "M7 4.5v11l8.5-5.5z",
      body: (
        <>
          <p>Tap Study on a deck, pick an answer, then rate how well you knew it. Your rating decides when the card comes back.</p>
          <p>For a shorter round, open the deck and choose a number under &ldquo;Cards this session&rdquo;.</p>
        </>
      ),
    },
    {
      title: "The four ratings",
      icon: "M4 15.5v-4M8 15.5v-7M12 15.5v-9M16 15.5v-11",
      body: (
        <>
          <Key
            rows={[
              ["wrong", "Again", "You did not know it. Back within minutes."],
              ["learning", "Hard", "You got it, but it was a struggle."],
              ["review", "Good", "You knew it. Use this one most."],
              ["new", "Easy", "No effort. It stays away the longest."],
            ]}
          />
          <p>On a phone, swipe the answered card right for Good or left for Again. The arrow at the top right takes back your last rating.</p>
        </>
      ),
    },
    {
      title: "New, learning and due",
      icon: "M10 5.5V10l3 2M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0z",
      body: (
        <Key
          rows={[
            ["new", "New", "Cards you have not seen yet."],
            ["learning", "Learning", "Cards that come back within minutes."],
            ["review", "Due", "Cards whose day to be reviewed has come."],
          ]}
        />
      ),
    },
    {
      title: "Missed and flagged cards",
      icon: "M5 17V3.5h9.5L12.5 7l2 3.5H5",
      body: <p>Open a deck to review just the cards you miss most. Tap Flag on any card to collect it in its own list. Reviewing these lists does not change when cards come back.</p>,
    },
  ],
  Cards: [
    {
      title: "Find a card",
      icon: "M14.5 9a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0zM13.2 13.2L17 17",
      body: <p>Open a deck and tap the magnifier. Search words in the question, choices, explanation or your notes, or type a card number.</p>,
    },
    {
      title: "Fix an answer or add a note",
      icon: "M4 16l.8-3.4 8.6-8.6 2.6 2.6-8.6 8.6zM11.6 5.8l2.6 2.6",
      body: <p>Tap Edit on the card. Correct the right answer, or write a note that shows after you answer. You can restore the original at any time. On a card you wrote yourself, add the note while studying or reviewing.</p>,
    },
    {
      title: "Make your own cards",
      icon: "M10 4v12M4 10h12",
      body: (
        <>
          <p>Open any deck and tap Add a card. Choose Flip card or Multiple choice, then fill it in. You can add a picture to the question.</p>
          <p>To change or delete one you wrote, find it with the magnifier, open it and tap Edit.</p>
        </>
      ),
    },
  ],
  Decks: [
    {
      title: "Add a deck",
      icon: "M10 3.5v9M6.5 9l3.5 3.5L13.5 9M4 16.5h12",
      body: <p>Tap Add deck on the home page. Name a new one to write yourself, or tap Import a file to bring in an .apkg deck exported from Anki or a deck a classmate shared.</p>,
    },
    {
      title: "Use folders",
      icon: "M2.5 15.5v-11h5l2 2.5h8v8.5z",
      body: <p>Tap Add folder on the home page, then add decks inside it. The pencil in a folder changes its name or color, or deletes it. Deleting a folder keeps its decks.</p>,
    },
    {
      title: "Share a deck",
      icon: "M10 12V3.5M6.5 7L10 3.5 13.5 7M4.5 10.5v6h11v-6",
      body: <p>Open the deck and tap Share. Copy a link to send, or export a file, which your classmate opens with Add deck, then Import a file. Decks with pictures or very many cards need the file. Your progress, notes and flags are never included.</p>,
    },
    {
      title: "Rename, recolor or move a deck",
      icon: "M10 3.5c3 3.4 4.5 5.8 4.5 8a4.5 4.5 0 0 1-9 0c0-2.2 1.5-4.6 4.5-8z",
      body: <p>Open the deck and tap the pencil at the top. There you can also move it to another folder.</p>,
    },
    {
      title: "Start a deck over",
      icon: "M4.5 10a5.5 5.5 0 1 0 1.8-4.1L4.5 7.5M4.5 4v3.5H8",
      body: <p>Open the deck and tap Reset at the bottom of its Progress card. Flags, notes and answer fixes stay. Reset appears once you have studied a card.</p>,
    },
  ],
  App: [
    {
      title: "Where your progress is kept",
      icon: "M6 9V7a4 4 0 0 1 8 0v2M4.5 9h11v7.5h-11z",
      body: (
        <p>
          Only in this browser, on this device. It does not follow you to another phone or laptop, and <b>clearing your browser&apos;s data erases it</b>, along with decks and cards you added.
        </p>
      ),
    },
    {
      title: "Use it like an app, offline",
      icon: "M6 2.5h8v15H6zM9 15h2",
      body: (
        <>
          <p>On an iPhone, tap Share in Safari, then Add to Home Screen. On Android, open the browser menu and tap Install or Add to Home screen.</p>
          <p>Open it once with internet and let the decks load. After that it works without a connection.</p>
        </>
      ),
    },
    {
      title: "Dark mode, text size, limits",
      icon: "M15.5 12A6.5 6.5 0 0 1 8 4.5a6.5 6.5 0 1 0 7.5 7.5z",
      body: <p>All in Settings, the button beside the question mark. You can also shuffle new cards and answer choices there.</p>,
    },
    {
      title: "Keyboard shortcuts",
      icon: "M2.5 5.5h15v9h-15zM5.5 8.5h.1M8.5 8.5h.1M11.5 8.5h.1M14.5 8.5h.1M7 11.5h6",
      body: (
        <Key
          rows={[
            ["key", "A B C", "Pick an answer"],
            ["key", "Space", "Flip the card"],
            ["key", "1 2 3 4", "Again, Hard, Good, Easy"],
            ["key", "U", "Undo the last rating"],
            ["key", "Esc", "Go back"],
          ]}
        />
      ),
    },
  ],
};

export function Help({ onClose }: { onClose: () => void }) {
  const [tab, setTab] = useState("Study");
  return (
    <section className="label settings help">
      <header className="help-head">
        <h2>Help center</h2>
        <p>Answer, rate, repeat. Everything else is here.</p>
        <div className="fan-wrap">
          <Fan />
        </div>
      </header>
      <div className="help-body">
        <ToggleGroup className="seg" aria-label="Help topics" value={[tab]} onValueChange={(v) => v[0] && setTab(v[0])}>
          {Object.keys(TABS).map((name) => (
            <Toggle key={name} className="seg-item" value={name}>
              {name}
            </Toggle>
          ))}
        </ToggleGroup>
        <div className="help-topics" key={tab}>
          {TABS[tab].map(({ title, icon, body }, i) => (
            // One name, so opening a topic closes the last one. The first starts open: no tab greets you with only a list.
            <details key={title} name="help" open={i === 0}>
              <summary>
                <svg className="help-icon" viewBox="0 0 20 20" aria-hidden="true">
                  <path d={icon} />
                </svg>
                {title}
                <svg className="help-chevron" viewBox="0 0 20 20" aria-hidden="true">
                  <path d="M5 8l5 5 5-5" />
                </svg>
              </summary>
              <div className="help-text">{body}</div>
            </details>
          ))}
        </div>
      </div>
      <div className="help-foot">
        <button className="btn btn-ink" data-focus onClick={onClose}>
          Done
        </button>
      </div>
    </section>
  );
}
