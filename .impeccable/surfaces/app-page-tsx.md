---
version: 1
slug: "app-page-tsx"
primary_target: "app/page.tsx"
related_targets: []
---

# Surface: the whole app (deck shelf, deck page, study screen, pop-ups)

Scope: `app/page.tsx` and everything it renders. Mode: Operate.

Audience and job: one med-tech student getting through their own reviewer cards, phone and laptop equally. Task: pick a deck, answer a card by tapping an option, rate it, repeat. Content: the CC1 and Clear Copy decks (images in some stems and options, shared headings, option lists up to ten long). Constraints: all in the browser, no accounts.

Confirmed on 2026-12-22: the user wants "the feeling" of Apple rather than a copy of one Apple product; an in-app light/dark option; a component framework (Base UI plus next-themes); the coloured bar on each card stays.

Unresolved: syncing progress across devices. The app is named flashcardx (lowercase); an opening screen plays its mark, then the shelf opens on an app bar (mark, name, settings), an ink greeting panel with a fan of the three kinds of card, and the decks.

## Direction contract

THESIS: Every card is still a reagent label: a band states what it is, a number says where you are, the body is the question, a ruled lot line closes it. Around the label everything is quiet and Apple-like. It refuses both the loud study app and the anonymous white-card-on-grey app.

OWN-WORLD: Labels stay light in both themes (#ffffff light, #f5f5f7 dark) with ink #1d1d1f: ink band for names and section titles, state-coloured band on study cards (blue new, orange learning, green review; red for wrong and Again), big tight numerals, tracked caps for band and lot lines, 1.5px ink lot rule, ink primary buttons. The shell is Apple's: #f5f5f7 light, #111113 dark grey (never black, never navy again), system type (San Francisco on Apple devices), 22px card corners, capsule buttons, ringed option letters, soft low shadows, a translucent blurred top bar, grouped lists with switches and a segmented Appearance control (Base UI, next-themes).

STORY: They are greeted, see how much is waiting, open a deck, read one question, tap an option, see the reviewer's answer, say how it went, and the next card is already there.

FIRST VIEWPORT: Shelf, after an opening screen that plays the mark. A translucent app bar (mark, lowercase name, a Settings icon button); an ink greeting panel holding the greeting, the count of waiting cards, a credited study quote under a hairline rule, and a fan of three label cards that rises past the panel's top edge on wide screens; "Decks" with an Add deck capsule; deck cards as soft stacks, each a clickable label with an ink band (name, card count), a thin progress line, New / Learning / Due numerals in their state colours, an ink Study capsule beside an outlined "See progress" (44px), and a ruled lot line. Primary action: the ink Study button.

SIGNATURE: Pop-ups rise from the bottom edge as sheets on a phone and scale in as centred panels on wider screens, on the iOS sheet curve; the answered card slides off the stack with the next one beneath it. Motion grammar: cubic-bezier(0.32, 0.72, 0, 1); 220 to 460 ms for state changes; the opening screen (about 1.5 s, one accelerating bolt strike with a single ring, letters 30 ms apart, a 520 ms exit); one staggered entrance on the shelf (520 to 600 ms) and a 900 ms deal-in of the fan; a sharper exit curve for the card that leaves.

FORM: seed: none (pinned). "lets do the whole ui design more apple"; "i want the feeling"; "Keep the coloured bar"; "dont lose the whole design last time tho, i still the cards on those just have it an apple feeling"; "the dark bg on apple should stay"; "and the font style and the rounded".

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
