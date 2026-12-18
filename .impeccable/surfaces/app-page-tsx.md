---
version: 1
slug: "app-page-tsx"
primary_target: "app/page.tsx"
related_targets: []
---

# Surface: the whole app (deck shelf + study screen)

Scope: `app/page.tsx` and everything it renders. Mode: Operate.

Audience and job: one med-tech student getting through their own reviewer cards, phone and laptop equally. Task: pick a deck, answer a card by tapping an option, rate it, repeat. Content: the CC1 deck (458 cards, images in some stems and options, shared headings, option lists up to ten long). Constraints: all in the browser, no accounts.

Unresolved: syncing progress across devices; a name for the app.

## Direction contract

THESIS: Every card is a reagent label: a coloured band states what it is, a number says where you are, the body is the question. It refuses the soft rounded white card on a grey page with one indigo accent.

OWN-WORLD: Deep navy shell (#13213b, changed from amber brown at the user's request on 2026-12-18) holding label-white stock (#f5f6f2) with ink black (#14171a). Three state colours: blue new, orange learning, green review; red for a wrong pick and for Again. The four rating bands reuse these hues (Again red, Hard orange, Good green, Easy blue). Archivo in two widths: condensed tracked caps for label lines and bands, normal width for reading. Square-ish 6px corners, 1.5px ink rules, boxed option letters, tabular numerals.

STORY: They see what is due, start, read one question, tap an option, see the reviewer's answer, say how it went, and the app brings the card back at the right time.

FIRST VIEWPORT: Study screen. Navy header with back, deck name and three counts; a row of ticks, one per card in the session; one label card filling the width with a state-coloured band carrying the state word and the card number as the largest type on screen; question, lettered option rows; a ruled lot line; four rating bands pinned at the bottom, each with the interval it leads to. Primary action: the option rows, then the rating bands.

SIGNATURE: The banded label and the answered card sliding off the stack with the next one already beneath it. Motion grammar: 180 to 240 ms, ease-out, state changes only.

FORM: Reagent label, candidate 6 of 7 on the grounded list. seed:78240716905f5e89

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
