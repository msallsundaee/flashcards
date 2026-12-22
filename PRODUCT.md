# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Next.js (App Router, TypeScript), chosen by the user. Runs fully in the browser: no backend, no accounts. Decks and progress are stored on the device.

## Users

One medical-technology student reviewing Clinical Chemistry for exams. They study on a phone and on a laptop about equally (confirmed), in short sessions between other things and in longer sessions at a desk.

## Product Purpose

Turn the student's own answered reviewer PDFs into flashcards they can actually study, because importing the `.apkg` into Anki did not work for them. Success: they open the app, pick a deck, and get through cards quickly, with the app deciding what to show next.

## Positioning

It studies their own reviewer material, not a generic question bank: every card comes from the compilation they already use, with the highlighted answer as the key.

## Operating Context

- Source material is answered multiple-choice reviewer PDFs (answers marked with a highlighter). They were converted to Anki `.apkg` decks in this folder's parent (`CC1-Anki-Deck.apkg`, 458 cards, 38 images).
- Cards are mostly multiple choice (2 to 10 options, lettered a to j), some with images in the question or as the options, some with a shared heading that applies to a group of questions. A few cards have no options (recall cards).

## Capabilities and Constraints

- Study a card two ways at once (confirmed): tap an option to answer and see right/wrong immediately, then rate Again / Hard / Good / Easy so reviews are scheduled like Anki. Cards without options are flip cards.
- Decks ship built in, and the user can also upload other Anki `.apkg` files in the browser (confirmed).
- Keyboard shortcuts on laptop.
- Not decided / not built: syncing progress between phone and laptop, editing cards, deck statistics beyond counts.

## Evidence on Hand

- `../CC1-Anki-Deck.apkg`: real deck, 458 cards. A second deck from `../clear-copy.pdf` is being generated.
- Name: flashcardx, always lowercase (the user's choice, 2026-12-22). Logo authored in code, with no tile around it: a small label card with a flash bolt and one sheet behind (`app/logo.tsx`). The favicon `public/logo.svg` draws the same card in ink on light browser tabs and in white on dark ones.

## Product Principles

1. The card is the product: nothing on screen competes with the question.
2. One thumb is enough on a phone; one hand on the keyboard is enough on a laptop.
3. The app decides what is next; the student never manages a queue.
4. Their material, unchanged: the wording and images of the reviewer are kept as they are.
