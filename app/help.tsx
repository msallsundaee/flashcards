import "./help.css";
import type { ReactNode } from "react";

// The manual. Keep it in step with the app: a changed feature changes its answer here.
const TOPICS: [string, ReactNode][] = [
  [
    "Start studying",
    <>
      <p>Tap Study on a deck. Pick an answer, or tap to flip the card, then rate how well you knew it. The rating decides when the card comes back.</p>
      <p>To do a shorter round, tap the deck and choose a number under &ldquo;Cards this session&rdquo;.</p>
    </>,
  ],
  [
    "What the four ratings mean",
    <>
      <ul>
        <li>
          <b>Again:</b> you did not know it. It comes back within minutes.
        </li>
        <li>
          <b>Hard:</b> you got it, but it was a struggle.
        </li>
        <li>
          <b>Good:</b> you knew it. Use this one most.
        </li>
        <li>
          <b>Easy:</b> no effort at all. It stays away the longest.
        </li>
      </ul>
      <p>Each button shows when the card would return. On a phone you can also swipe the answered card: right for Good, left for Again. The arrow at the top right takes back your last rating.</p>
    </>,
  ],
  [
    "New, learning and due",
    <ul key="u">
      <li>
        <b>New:</b> cards you have not seen yet.
      </li>
      <li>
        <b>Learning:</b> cards that come back within minutes.
      </li>
      <li>
        <b>Due:</b> cards whose day to be reviewed has come.
      </li>
      <li>
        <b>Known well:</b> cards with three weeks or more between reviews.
      </li>
    </ul>,
  ],
  [
    "Missed and flagged cards",
    <p key="p">Tap a deck to see the cards you missed today and the ones you miss most, and review just those. Tap Flag on any card to collect it in its own list. Reviewing these lists does not change when cards come back.</p>,
  ],
  ["Find a card", <p key="p">Open a deck and tap the magnifier. Search for words in the question, choices, explanation or your notes, or type a card number.</p>],
  ["Fix an answer or add a note", <p key="p">Tap Edit on the card. You can correct the right answer and write a note that shows after you answer. You can restore the original at any time.</p>],
  [
    "Make your own cards",
    <>
      <p>Tap Add deck to name a new deck, or open any deck and tap Add a card. Type a question and an answer. Add wrong choices, one per line, to make it multiple choice.</p>
      <p>To change or delete a card you wrote, find it with the magnifier, open it and tap Edit.</p>
    </>,
  ],
  ["Import from Anki", <p key="p">In Anki, export the deck as an .apkg file. Here, tap Add deck, then Import .apkg.</p>],
  ["Rename or recolor a deck", <p key="p">Open the deck and tap the pencil.</p>],
  ["Start a deck over", <p key="p">Open the deck and tap Reset at the bottom of its Progress card. Flags, notes and answer fixes stay. Reset appears once you have studied a card.</p>],
  ["Dark mode, text size, limits", <p key="p">All in Settings, the button beside the question mark. You can also shuffle new cards and answer choices there.</p>],
  [
    "Use it like an app, even offline",
    <>
      <p>On an iPhone, tap Share in Safari, then Add to Home Screen. On Android, open the browser menu and tap Add to Home screen or Install.</p>
      <p>Open it once with internet and let the decks load. After that it works without a connection.</p>
    </>,
  ],
  [
    "Where your progress is kept",
    <p key="p">
      Only in this browser, on this device. It does not follow you to another phone or laptop, and <b>clearing your browser&apos;s data erases it</b>, along with decks and cards you added.
    </p>,
  ],
  [
    "Keyboard shortcuts",
    <dl key="d" className="help-keys">
      {[
        ["A, B, C…", "Pick an answer"],
        ["Space", "Flip the card"],
        ["1 2 3 4", "Again, Hard, Good, Easy"],
        ["U", "Undo the last rating"],
        ["Esc", "Go back"],
      ].map(([keys, what]) => (
        <div key={keys}>
          <dt>{keys}</dt>
          <dd>{what}</dd>
        </div>
      ))}
    </dl>,
  ],
];

export function Help({ onClose }: { onClose: () => void }) {
  return (
    <section className="label settings">
      <div className="band band-ink">
        <h2 className="band-state">Help center</h2>
      </div>
      <div className="settings-body">
        <div className="list help" data-focus tabIndex={-1}>
          {TOPICS.map(([title, body]) => (
            // One name, so opening a topic closes the last one and the list stays short.
            <details key={title} name="help">
              <summary>
                {title}
                <svg viewBox="0 0 20 20" aria-hidden="true">
                  <path d="M5 8l5 5 5-5" />
                </svg>
              </summary>
              <div className="help-text">{body}</div>
            </details>
          ))}
        </div>
        <button className="btn btn-ink" onClick={onClose}>
          Done
        </button>
      </div>
    </section>
  );
}
