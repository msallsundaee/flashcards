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

<!-- impeccable:design-map -->
Name: flashcardx
Colors: primary: ink #1d1d1f; secondary: new #1d4ed8; tertiary: switch-on #34c759; neutral: ink-2 #55555a; primary: ink-hover #3a3a3c; secondary: learning #c2410c; secondary: review #15803d (+31 more in the sidecar)
Fonts: -apple-system (display, headline, title, prompt, body, numeral, band-state, label)
Spacing: xs 8px, sm 12px, md 16px, lg 20px, xl 28px
Radius: seg-item 8px, seg 10px, field 12px, s 14px, rating 18px, card 22px, panel 24px, panel-wide 32px, sheet 26px, capsule 999px
North Star: "The Reagent Label"
Rules:
- The Light Label Rule. Labels are light paper with dark ink in both themes, and declare `color-scheme: light` so their form controls follow.
- The State Colour Rule. Blue, orange, green and red mean new, learning, review and wrong, and nothing else.
- The Lit Rule. A state colour placed directly on the shell uses its lit token; on a label it uses the base token.
- The Grey Shell Rule. The dark shell is dark grey (`shell-dark`).
- The Label Furniture Rule. Tracked capitals belong to label furniture: the band state, the lot line, numeral captions, rating names.
- (+3 more)
Elevation:
- Label: 0 1px 2px rgb(0 0 0 / 0.05), 0 18px 36px -18px rgb(0 0 0 / 0.2)
- Control: 0 1px 2px rgb(0 0 0 / 0.07), 0 3px 10px -3px rgb(0 0 0 / 0.12)
- Sheet: 0 -10px 44px rgb(0 0 0 / 0.3)
- Thumb: 0 0 0 0.5px rgb(0 0 0 / 0.05), 0 3px 7px rgb(0 0 0 / 0.18)
- Mark: drop-shadow(0 1px 1.5px rgb(0 0 0 / 0.24))
- Fan: drop-shadow(0 8px 12px rgb(0 0 0 / 0.45))
Don't:
- Don't bring back the navy shell or use pure black; the dark shell is `shell-dark`.
- Don't make cards dark in dark mode.
- Don't remove the coloured band from study cards.
- Don't use blue, orange, green or red for anything other than new, learning, review and wrong; the brand (the mark, the "x" of the wordmark, the opening ring, the fan of three cards) is the only exception.
- Don't load a display webfont or set headings in tracked capitals.
- Don't add backdrop blur or translucency beyond the sticky bar at the top of a screen, or stack a second bar under it.
- Don't put more than one ink primary button on a label.
Map: components/ui/logo.tsx
Map: public/logo.svg
Full: .impeccable/design-full.md (read a section when you need its detail)
