---
name: flashcardx
description: Reagent-label study cards on a quiet, Apple-like shell, in light and dark.
colors:
  ink: "#1d1d1f"
  ink-2: "#55555a"
  ink-hover: "#3a3a3c"
  new: "#1d4ed8"
  learning: "#c2410c"
  review: "#15803d"
  wrong: "#b91c1c"
  wrong-hover: "#991b1b"
  right-tint: "#e2f3e7"
  wrong-tint: "#fbe7e4"
  switch-on: "#34c759"
  switch-off: "#c9ccd1"
  shell: "#f5f5f7"
  shell-line: "#c7c7cc"
  shell-text: "#1d1d1f"
  shell-text-2: "#6e6e73"
  shell-fill: "rgb(118 118 128 / 0.12)"
  bar: "rgb(245 245 247 / 0.78)"
  focus: "#3b82f6"
  label: "#ffffff"
  label-2: "#f2f2f7"
  paper: "#ffffff"
  rule: "#d1d1d6"
  under: "#e3e3e8"
  shell-dark: "#111113"
  shell-line-dark: "#48484d"
  shell-text-dark: "#f5f5f7"
  shell-text-2-dark: "#a1a1a6"
  shell-fill-dark: "rgb(118 118 128 / 0.26)"
  bar-dark: "rgb(17 17 19 / 0.76)"
  label-dark: "#f5f5f7"
  label-2-dark: "#e8e8ed"
  rule-dark: "#c7c7cc"
  under-dark: "#b9b9bf"
  new-lit-dark: "#6ea8ff"
  learning-lit-dark: "#ffa05c"
  review-lit-dark: "#4cd47a"
  focus-dark: "#6ea8ff"
typography:
  display:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', system-ui, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', system-ui, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "-0.02em"
  title:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', system-ui, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  prompt:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', system-ui, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "1.1875rem"
    fontWeight: 600
    lineHeight: 1.36
    letterSpacing: "-0.015em"
  body:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', system-ui, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: "-0.01em"
    fontFeature: "tnum"
  numeral:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', system-ui, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "2rem"
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: "-0.035em"
  band-state:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', system-ui, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 700
    letterSpacing: "0.08em"
  label:
    fontFamily: "-apple-system, BlinkMacSystemFont, 'SF Pro Text', system-ui, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif"
    fontSize: "0.6875rem"
    fontWeight: 600
    letterSpacing: "0.07em"
rounded:
  seg-item: "8px"
  seg: "10px"
  field: "12px"
  s: "14px"
  rating: "18px"
  card: "22px"
  panel: "24px"
  panel-wide: "32px"
  sheet: "26px"
  capsule: "999px"
spacing:
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "20px"
  xl: "28px"
components:
  label-card:
    backgroundColor: "{colors.label}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
  band:
    backgroundColor: "{colors.new}"
    textColor: "#ffffff"
    typography: "{typography.band-state}"
    padding: "8px 20px"
    height: "54px"
  band-learning:
    backgroundColor: "{colors.learning}"
  band-review:
    backgroundColor: "{colors.review}"
  band-ink:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.label}"
  band-deck:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.label}"
    padding: "8px 20px"
    height: "58px"
  brand-bar:
    backgroundColor: "{colors.bar}"
    textColor: "{colors.shell-text}"
    padding: "10px 20px"
  brand-mark:
    size: "34px"
  hello:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.label}"
    typography: "{typography.display}"
    rounded: "{rounded.panel}"
    padding: "18px 20px"
  button-ink:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.label}"
    rounded: "{rounded.capsule}"
    padding: "0 18px"
    height: "52px"
  button-ink-hover:
    backgroundColor: "{colors.ink-hover}"
  button-line:
    textColor: "{colors.ink}"
    rounded: "{rounded.capsule}"
    padding: "0 18px"
    height: "52px"
  button-line-hover:
    backgroundColor: "{colors.label-2}"
  button-danger:
    backgroundColor: "{colors.wrong}"
    textColor: "#ffffff"
    rounded: "{rounded.capsule}"
    height: "52px"
  button-danger-hover:
    backgroundColor: "{colors.wrong-hover}"
  button-deck:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.label}"
    rounded: "{rounded.capsule}"
    padding: "0 18px"
    height: "44px"
  button-shell:
    backgroundColor: "{colors.shell-fill}"
    textColor: "{colors.shell-text}"
    rounded: "{rounded.capsule}"
    padding: "0 18px"
    height: "44px"
  icon-button:
    backgroundColor: "{colors.shell-fill}"
    textColor: "{colors.shell-text}"
    rounded: "{rounded.capsule}"
    size: "44px"
  button-label:
    backgroundColor: "{colors.label}"
    textColor: "{colors.ink}"
    rounded: "{rounded.capsule}"
    height: "64px"
  option:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.s}"
    padding: "10px 14px"
    height: "52px"
  option-right:
    backgroundColor: "{colors.right-tint}"
  option-wrong:
    backgroundColor: "{colors.wrong-tint}"
  rating-again:
    backgroundColor: "{colors.wrong}"
    textColor: "#ffffff"
    rounded: "{rounded.rating}"
    height: "64px"
  rating-hard:
    backgroundColor: "{colors.learning}"
  rating-good:
    backgroundColor: "{colors.review}"
  rating-easy:
    backgroundColor: "{colors.new}"
  field:
    backgroundColor: "{colors.label-2}"
    textColor: "{colors.ink}"
    rounded: "{rounded.field}"
    padding: "10px 14px"
    height: "48px"
  size-picker:
    backgroundColor: "{colors.label-2}"
    rounded: "{rounded.s}"
    height: "48px"
  size-picker-control:
    backgroundColor: "{colors.label}"
    textColor: "{colors.ink}"
    rounded: "{rounded.field}"
    padding: "6px 12px"
    height: "40px"
    width: "7rem"
  list:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.s}"
  list-row:
    padding: "10px 16px"
    height: "54px"
  switch:
    backgroundColor: "{colors.switch-off}"
    rounded: "{rounded.capsule}"
    width: "51px"
    height: "31px"
  switch-checked:
    backgroundColor: "{colors.switch-on}"
  segmented:
    backgroundColor: "{colors.label-2}"
    rounded: "{rounded.seg}"
    padding: "2px"
  segmented-item-pressed:
    backgroundColor: "{colors.paper}"
    rounded: "{rounded.seg-item}"
    height: "36px"
---

# Design System: flashcardx

## Overview

**Creative North Star: "The Reagent Label"**

Every card is a label off a reagent bottle: a band across the top states what the thing is, a heavy numeral says where you are, the body carries the question, and a ruled lot line closes it. The label is the one loud object on screen. Everything around it is a quiet, Apple-like shell: the platform's own interface typeface, round corners, capsule controls, soft low shadows, a translucent blurred bar, bottom sheets, grouped lists with switches.

Two layers, two behaviours. The shell changes with the theme (pale grey in light, dark grey in dark). The labels do not: they stay light paper with dark ink in both themes, so a question reads the same at midnight as at noon. Colour belongs to card state only: blue is new, orange is learning, green is review, red is a wrong pick and Again.

The brand is the label in miniature. The mark is a small label card with a flash bolt on it and no tile around it, the name is always lowercase, an opening screen assembles the mark before the app appears, and the shelf greets from an ink panel: the label's band grown large.

The system refuses the loud gamified study app and the anonymous white-card-on-grey app alike. The earlier navy shell is retired; the dark shell is grey, never navy and never pure black.

**Key Characteristics:**
- Label anatomy on every surface: band, body, lot line.
- The ink band scales: deck names, section titles, and the greeting panel on the shelf.
- Labels stay light in both themes; only the shell flips.
- Four state colours and ink. No decorative colour.
- System type with tight negative tracking; heavy tabular numerals.
- Capsules, 22px label corners, soft shadows, one translucent bar at the top of each screen.
- Motion on the iOS sheet curve, removed entirely under reduced motion.

## Colors

A near-monochrome ink-and-paper palette on a grey shell, with four saturated state colours that only ever mean card state.

### Primary
- **Label Ink** (`ink`): text on every label, the ink band behind deck names and section titles, the greeting panel on the shelf, the primary button, the 1.5px lot rule, option letter rings. `ink-hover` is its hover step on the primary button.

### Secondary
- **New Blue** (`new`): band of a new card, the New numeral, the Easy rating.
- **Learning Orange** (`learning`): band of a learning card, the Learning numeral and progress segment, the Hard rating.
- **Review Green** (`review`): band of a review card, the Due numeral, the correct option and its letter disc, the revealed answer, the Good rating, the "known" progress segment (mixed 45% into the label for "reviewing").
- **Wrong Red** (`wrong`): the wrong option and its letter disc, the Again rating, destructive buttons, field errors, the notice border. `wrong-hover` is its hover step.
- **Right Tint / Wrong Tint** (`right-tint`, `wrong-tint`): the fill of an answered option, always paired with a border in the full colour and a change in the letter disc, never colour alone.

### Tertiary
- **Lit state colours** (`new-lit-dark`, `learning-lit-dark`, `review-lit-dark`): the same three states where they sit directly on the dark shell (the counts in the top bar, the current tick). In light the lit values equal the base ones.
- **Focus Blue** (`focus`, `focus-dark`): the 3px focus ring, the caret, the selection tint (35%).
- **Switch Green** (`switch-on`) and **Switch Grey** (`switch-off`): the switch track only.

### Neutral
- **Shell** (`shell`, `shell-dark`): the page. Pale grey in light, dark grey in dark.
- **Shell Text / Shell Text 2** (`shell-text`, `shell-text-2` and dark pairs): greeting and headings on the shell; secondary lines, counts and hints.
- **Shell Line** (`shell-line`): unfilled progress ticks and the scrollbar thumb.
- **Shell Fill** (`shell-fill`): the translucent capsule behind controls that sit on the shell.
- **Bar** (`bar`): the sticky top bar, the shell colour at about 77% under a blur.
- **Label / Label 2** (`label`, `label-2`): the card face; its recessed parts (fields, notes, the settings sheet body, the segmented track).
- **Paper** (`paper`): white in both themes; options, grouped lists, images, the selected segment.
- **Rule** (`rule`): hairlines inside a label (row dividers, option and field borders, legend rules).
- **Under** (`under`): the sheet peeking out beneath a card or deck; the third sheet mixes it 70% with the shell.
- **Ink 2** (`ink-2`): secondary text on a label.

### Named Rules
**The Light Label Rule.** Labels are light paper with dark ink in both themes, and declare `color-scheme: light` so their form controls follow. A dark card is not part of this system.

**The State Colour Rule.** Blue, orange, green and red mean new, learning, review and wrong, and nothing else. Chrome, emphasis and decoration use ink or the shell neutrals. The brand is the single exception, and it only ever draws cards: the mark is a new card, band and all; the "x" of the wordmark and the ring on the opening screen take the lit blue; the fan on the greeting panel shows one card of each state.

**The Lit Rule.** A state colour placed directly on the shell uses its lit token; on a label it uses the base token. Base tokens on the dark shell fail contrast.

**The Grey Shell Rule.** The dark shell is dark grey (`shell-dark`). Not black, not navy.

## Typography

**Display Font:** the platform interface face (San Francisco via `-apple-system` on Apple devices; Segoe UI, Roboto, Helvetica Neue, Arial elsewhere)
**Body Font:** the same stack
**Label/Mono Font:** none; numerals are the same face with tabular figures

**Character:** One family doing everything through weight and tracking: large sizes run heavy and tight, small furniture runs in tracked capitals. No webfont is loaded.

### Hierarchy
- **Display** (700, 1.75rem, `clamp(2.25rem, 4.2vw, 3.25rem)` from 720px, line-height 1.05, -0.03em): the greeting in the ink panel on the shelf. One per screen.
- **Headline** (700, 1.5rem, line-height 1, -0.02em): the "Decks" heading on the shelf.
- **Title** (700, 1.25rem, line-height 1.2, -0.02em, balanced wrap): the name in an ink band. The bar title is the same role at 1.1875rem, single line with ellipsis. The wordmark is the same weight at 1.375rem and -0.035em in the shelf bar, and at 1.875rem and -0.03em on the opening screen.
- **Prompt** (600, 1.1875rem, 1.375rem from 720px, line-height 1.36, -0.015em): the question. A shared heading above it steps down to 1rem / 500 in `ink-2`. Closing messages use 500 and cap at 44ch.
- **Body** (400, 1.0625rem, line-height 1.4, -0.01em, tabular figures): options, answers, rows, buttons (600). Secondary lines are 0.9375rem or 0.875rem; shell notes cap at 60ch. On the greeting panel the count line is 1rem (1.3125rem from 720px) and the quote 0.875rem (1.0625rem from 720px), its author in 600.
- **Numeral** (800, 2rem, line-height 1.1, -0.035em): New / Learning / Due tallies (1.75rem on shelf decks). The same voice at other sizes: the card number in the band (1.75rem, 2.375rem from 720px, -0.03em), legend figures (1.375rem), the drill score (3.5rem, 4.5rem from 720px, -0.04em).
- **Band State** (700, 0.8125rem, 0.08em, uppercase): the state word in a band; rating names use it at 0.07em.
- **Label** (600, 0.6875rem, 0.07em, uppercase): the lot line and the captions under numerals.

### Named Rules
**The Label Furniture Rule.** Tracked capitals belong to label furniture: the band state, the lot line, numeral captions, rating names. Headings, prompts, buttons and body text are sentence case with negative tracking.

**The Heavy Number Rule.** A count that matters is set at 800 with tight tracking and tabular figures; its unit or caption sits beside or under it in a smaller, lighter voice.

## Layout

Single column, centred. The shelf and deck page cap at 1080px; the study screen caps at 760px and widens to 1120px from 1000px when a card has options, where the question takes the left half and the options and ratings the right.

Gutters on a phone are 14px on the study screen, 16px on the deck page and 20px on the shelf; from 720px they are 24px for study and 32px elsewhere. Label padding is 20px, growing to 28px from 720px on study cards and pop-ups, and the band, body and lot line share that inset. Deck labels on the shelf are compact at every width: a 20px inset, a 58px band, 16px between the parts of the body, 8px between the two actions. Gaps run 8px between sibling controls, 16px between cards and groups.

The shelf runs in three steps: brand bar, greeting panel, decks. The panel sits 12px under the bar on a phone, 20px from 720px and 52px from 1000px, where the front card of the fan rises past the panel's top edge. Then 32px (52px from 720px) to the "Decks" heading, then the decks in an auto-fit grid of 320px-minimum columns with a 16px column gap and a 36px row gap, which leaves room for the stacked sheets beneath each deck. The closing note sits 48px under the grid.

The greeting panel is compact on a phone (18px by 20px padding, 6px between lines) with the fan as a 150px detail in its trailing corner, and the quote keeps to 62% of the width to leave that corner free. From 720px the padding is 32px by 48px, the text keeps to the left 54% and the fan takes the rest, up to 470px wide. The deck page becomes two balanced columns from 720px.

On the study screen the top bar is sticky and the rating dock is sticky to the bottom edge, fading into the shell over its first 16px. With a mouse from 720px the dock follows the card instead; below 520px of height it stops being sticky. Safe-area insets pad the top bar, the dock and bottom sheets. Touch targets are 44px minimum; primary buttons and options are 52px, the paired actions on a shelf deck 44px, ratings 64px. Keyboard hints show only on hover-capable fine pointers, and the key numbers on the ratings only from 720px wide.

## Elevation & Depth

Soft and low, in three steps: the shell is flat, labels float on one diffuse shadow, and overlays carry a deep one. Depth inside a label is tonal (`label` to `label-2` to `paper`) with hairlines, not shadows. The stack under a card is drawn with solid offset sheets in `under`, not with shadow.

### Shadow Vocabulary
- **Label** (`0 1px 2px rgb(0 0 0 / 0.05), 0 18px 36px -18px rgb(0 0 0 / 0.2)`; dark `0 0 0 1px rgb(255 255 255 / 0.1), 0 1px 2px rgb(0 0 0 / 0.4), 0 20px 34px -18px rgb(0 0 0 / 0.8)`): every label, and the greeting panel. The 1px light keyline in dark keeps an ink band's outline visible against the dark shell.
- **Control** (`0 1px 2px rgb(0 0 0 / 0.07), 0 3px 10px -3px rgb(0 0 0 / 0.12)`; dark `0 1px 2px rgb(0 0 0 / 0.35)`): ratings, the label button on the shell, the selected segment.
- **Sheet** (`0 -10px 44px rgb(0 0 0 / 0.3)`) and **Panel** (`0 30px 80px -20px rgb(0 0 0 / 0.55)`): the bottom sheet on a phone, the centred panel from 600px, over a 45% black backdrop. In dark both add the 1px light keyline of a label, and the centred panel's shadow deepens to hold against the dark shell (`0 0 0 1px rgb(255 255 255 / 0.1), 0 30px 80px -20px rgb(0 0 0 / 0.7)`).
- **Thumb** (`0 0 0 0.5px rgb(0 0 0 / 0.05), 0 3px 7px rgb(0 0 0 / 0.18)`): the switch thumb.
- **Mark** (`drop-shadow(0 1px 1.5px rgb(0 0 0 / 0.24))`): a contact shadow that follows the mark's own outline, the same in both themes.
- **Fan** (`drop-shadow(0 8px 12px rgb(0 0 0 / 0.45))`): each card of the fan on the ink greeting panel.

A top bar has no shadow: it is the shell colour at about 77% with `saturate(180%) blur(20px)` behind it.

### Named Rules
**The One Blur Rule.** Translucency and backdrop blur belong to the sticky bar at the top of a screen (the brand bar on the shelf, the title bar elsewhere) and to nothing else. Labels, panels, sheets and controls are opaque. The focus blur on the opening screen (letters arriving, the stage leaving) is motion, not a surface.

## Shapes

Round and continuous. Labels take 22px corners and clip their band to them. Everything pressed with a finger on the shell or at the foot of a label is a capsule (999px). Inside a label, corners step down with size: options and grouped lists 14px, fields, notes and images 12px, the segmented track 10px with 8px segments, rating keys 18px. Bottom sheets round only their top corners (26px); centred panels round all four (24px). The greeting panel takes 24px on a phone and 32px from 720px.

Lines are thin and deliberate: 1.5px for anything structural (the ink lot rule, option borders, the outlined button's inset ring, the dashed ink rule above a revealed answer, the underline on lot-line links) and 1px for field rings and row dividers. Option letters sit in a 28px ring that fills with the result colour once answered. Icons are 20px line drawings, 2px round stroke, no fill. The filled drawings are the brand's: the mark, a label card with no tile around it, and the fan of three cards on the greeting panel.

### Named Rules
**The Lot Line Rule.** A label that ends with secondary actions or provenance closes on a lot line: a 1.5px ink rule, inset to the label padding, with tracked-capital text and underlined text links.

## Components

Controls are calm and physical: they shrink a few percent when pressed (0.96 to 0.985), change over 220ms on `cubic-bezier(0.32, 0.72, 0, 1)`, and show a 3px focus ring offset 2px.

### Buttons
- **Shape:** capsule (999px), 52px tall, 17px semibold, 18px side padding. Disabled is 55% opacity.
- **Primary (ink):** ink fill, label-coloured text, full width of its container; hover lightens to `ink-hover`. One per label.
- **Outlined:** transparent with a 1.5px inset ink ring; hover fills `label-2`.
- **Danger:** `wrong` fill, white text; hover `wrong-hover`. Destructive confirmations only.
- **Compact pair (shelf decks):** the same ink and outlined capsules at 44px and 0.9375rem, side by side with 8px between. The ink one grows to fill the row; the outlined one hugs its text and wraps below only when the ink label runs long.
- **Shell capsule and icon button:** 44px, `shell-fill` behind shell text, no outline; hover mixes 16% shell text. The icon button is a 44px circle with a 20px line icon.
- **Label button on the shell:** 64px, label fill with the control shadow; the single action in the dock before ratings appear.
- **Text link:** inherits the lot line's voice, underlined 1.5px, thickening to 2.5px on hover or when pressed-on.

### Ratings
Four equal keys in the dock, 64px tall, 18px corners, white text on the state colour: Again red, Hard orange, Good green, Easy blue. Name in tracked capitals over the next interval in 0.875rem; hover brightens 12%.

### Options
- **Style:** full-width row, 52px minimum (56px from 720px), 14px corners, paper fill, 1.5px `rule` border, a ringed lowercase-source letter shown uppercase at the leading edge.
- **States:** hover darkens the border to ink; press fills `label-2`. Once answered, the right option takes a green border, `right-tint` fill, semibold text and a solid green letter disc; a wrong pick takes the red equivalents; the rest go transparent with `ink-2` text.

### Cards / Containers
- **Label:** `label` fill, 22px corners, label shadow, overflow clipped. Band on top (54px minimum, 58px on shelf decks, 64px on study cards and pop-ups from 720px), body, optional lot line (10px above and 13px below its text; 11px and 14px on shelf decks).
- **Band:** state colour with white text on study cards; ink with label-coloured text for deck names, section titles and sheets.
- **Deck label (shelf):** ink band with the name and card count, the fill line, three tallies, the compact pair ("Study N cards", "See progress"), lot line. The whole label opens the deck's page with a pointer cursor; its buttons keep their own jobs, and "See progress" is the keyboard way in.
- **Closing label:** when a session ends, the card gives way to a label with an ink band ("Done for today", or "Session done" when a session cap is reached), a 500-weight message, and one ink action above outlined ones ("Keep going" lifts the cap).
- **Stack:** one sheet in `under` peeks 8px below a card or deck, inset 10px each side; decks over 200 cards show a second, fainter one. With a mouse the top label lifts 4px on hover.
- **Progress:** a 6px segmented fill line directly under a deck's band and a 12px rounded bar on the deck page (orange learning, pale green reviewing, green known, `rule` for the rest); 5px rounded ticks under the study bar, ink for done and the lit state colour for the current card.
- **Notice:** 14px corners, 1.5px `wrong` border on a pale red fill, for load and import errors on the shell.

### Inputs / Fields
- **Style:** `label-2` fill, 1px inset `rule` ring, 12px corners, 48px minimum height, 16px text. Field labels are 0.9375rem semibold above the control.
- **Focus:** the global 3px focus ring. **Error:** a `wrong`, semibold message under the field.
- **Checkbox rows:** 22px native checkbox tinted ink, 44px minimum row.
- **Session size (deck page):** a `label-2` block with 14px corners, tight above the Study button whose count it changes. A 48px row reads "Cards this session" with a 7rem select at the trailing edge (`label` fill, 40px, semibold, a 16px ink chevron in place of the native arrow): All, the presets smaller than the waiting count (10, 20, 30, 50, 100), Custom. Custom adds a second row, "How many", with a number field of the same size.

### Lists, Switches, Segmented Control
- **Grouped list:** paper block with 14px corners; rows 54px minimum, semibold title with an optional 0.875rem `ink-2` line beneath, a control at the trailing edge, 1px `rule` divider between rows.
- **Switch (Base UI):** 51 by 31px track, `switch-off` to `switch-on`, a 27px white thumb travelling 20px over 260ms.
- **Segmented control (Base UI ToggleGroup):** `label-2` track with 2px padding; the pressed segment is paper, bold, with the control shadow. Used for Appearance (system, light, dark via next-themes).

### Navigation
Every screen opens on a sticky bar that is translucent and blurred, so content scrolls beneath it, and that pads itself for the top safe area.
- **Brand bar (shelf):** the 34px mark and the wordmark "flashcardx" in 1.375rem bold, 9px apart, at the leading edge; a 44px Settings icon button at the trailing edge; 10px above and below. Add deck stays beside the "Decks" heading.
- **Title bar (study, deck, drill):** a 44px back icon button, a 1.1875rem bold title with state counts beneath in 0.875rem, optional trailing controls.

### Brand
The name is flashcardx, always lowercase. The mark is a label card in miniature with no tile around it: a light card (`label`) with a `new` blue band across its top and an ink flash bolt on its body, and one grey sheet tilted 10 degrees behind it (shell text mixed 28% into the shell). It is drawn in code (`Mark` in `app/logo.tsx`), stays light in both themes like any label, and is used as drawn: 34px in the brand bar, 104px on the opening screen (128px from 720px). `public/logo.svg` is the favicon, the same drawing with the card and bolt swapping ink and light to follow the browser's colour scheme. The home-screen icons (180, 192 and 512px) set the mark on a full-bleed ink square because the platforms require an opaque one; that square belongs to those icons and nowhere else. The wordmark (`Wordmark`) is set in the interface face, not drawn: "flashcard" in shell text and the "x" in lit blue. The browser bar takes the shell colour of the theme showing.

### Greeting panel
The label's ink band grown into a panel at the top of the shelf: ink fill with label-coloured text in both themes, the label shadow, 24px corners (32px from 720px). It holds the greeting (Display), the count line (the number in bold, the words at 74% strength), and, under a 1px hairline standing in for the lot rule, a study quote at 62% strength with its author in semibold. The quote is picked at random each time the shelf opens from a fixed list of sourced lines about learning and keeping at it; new ones must be real and attributed.

A fan of three label cards sits at the trailing side: bands in review green, learning orange and new blue, a 2.5px ink rule at each foot, the outer two swung 17 degrees either way from one point below the panel, the front one raised 12px and carrying the mark's bolt. The panel's foot clips the fan; on wide screens it rises past the top edge. It deals in from 28px below over 900ms and, with a mouse, opens 30% wider while the panel is hovered (420ms).

### Opening screen
A full-screen layer in the shell colour, in the static HTML so it paints before any script. The mark assembles (front card 480ms, back sheet 460ms from 140ms, the band wiping across 320ms from 300ms), the bolt strikes at 620ms on the one accelerating curve in the app (`cubic-bezier(0.7, 0, 0.84, 0)`, 180ms), the mark kicks to 1.06 and a single 3px lit-blue ring expands and fades (700ms from 800ms), then the name sets letter by letter (380ms each, 30ms apart, from 820ms). A 120px loading line appears only if loading runs past 1.5s. The screen leaves when the app sets `data-ready` on `<html>`, never before 1700ms: the stage scales to 1.35 and blurs while the layer fades over 520ms. An 8s failsafe hides it regardless. Under reduced motion the finished logo shows, then hides, and the loading line is removed.

### Pop-ups (Base UI Dialog)
A label with an ink band. On a phone it rises from the bottom edge as a sheet over 460ms; from 600px it is a centred panel up to 520px wide that fades and scales in from 0.95. Actions sit in a two-column row at the foot.

### Card change
The answered card slides off to the left with a slight rotation (260ms, on the sharper exit curve `cubic-bezier(0.5, 0, 0.9, 0.4)`) while the next one rises from 10px below at 0.97 scale (420ms).

### Shelf entrance
Nothing on the shelf starts moving until the opening screen lifts. Then the fan deals in and each deck rises the same way as a card (520ms), 80ms after the one before it; its progress line then grows from nothing (600ms, starting 240ms later). A deck that is still loading dims its status line very slightly (to 85% and back, 1.4s). All animation and transition is switched off under `prefers-reduced-motion`.

## Do's and Don'ts

### Do:
- **Do** build every new surface as a label: band, body, and a lot line when there are secondary actions.
- **Do** keep labels light in both themes and let only the shell tokens change under `[data-theme="dark"]`.
- **Do** use the lit state tokens for state colour on the shell and the base tokens on a label.
- **Do** use the system font stack, tabular figures, and weight 800 for counts.
- **Do** use capsules for shell and footer buttons, 22px for labels, 14px and 12px inside them.
- **Do** pair every right or wrong colour with a second signal: border, weight, filled letter disc.
- **Do** move things on `cubic-bezier(0.32, 0.72, 0, 1)`, keep staggered entrances to the shelf and the opening screen, and keep the reduced-motion switch-off intact.
- **Do** run the shelf in three steps (brand bar, ink greeting panel, decks) with 36px between rows of decks and a 20px inset inside a deck label.
- **Do** write the name lowercase, flashcardx, and use the mark without a tile; the ink square belongs to the home-screen icons only.
- **Do** let a whole deck label open its deck, and keep a real button on it for the keyboard.
- **Do** keep touch targets at 44px or more and the rating keys at 64px, pinned to the bottom edge on touch screens.

### Don't:
- **Don't** bring back the navy shell or use pure black; the dark shell is `shell-dark`.
- **Don't** make cards dark in dark mode.
- **Don't** remove the coloured band from study cards.
- **Don't** use blue, orange, green or red for anything other than new, learning, review and wrong; the brand (the mark, the "x" of the wordmark, the opening ring, the fan of three cards) is the only exception.
- **Don't** load a display webfont or set headings in tracked capitals.
- **Don't** add backdrop blur or translucency beyond the sticky bar at the top of a screen, or stack a second bar under it.
- **Don't** put more than one ink primary button on a label.
