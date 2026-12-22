# Accounts and sign-in for flashcardx

## Short answer

- Yes, accounts need a backend, but not one we build or run ourselves.
- Today all progress lives inside each browser. An account needs one place online that every device can read and write.
- Recommended: Supabase, a hosted service that gives both sign-in and a database. The site stays on Netlify exactly as it is.
- Cost: its free tier should cover this. I will confirm the current limits before we start.

## What you would see in the app

- The app still works without an account, as it does now.
- A "Sign in" button in the top bar opens a pop-up.
- Once signed in, progress, missed cards, flags, notes and settings follow you to any phone or laptop.
- The first sign-in uploads what is already on that device, so nothing is lost.
- Settings gains "Sign out" and "Delete my account and data".

## Decisions I need from you

1. Sign-in method: a Google button, an emailed link (no password), or email with a password. I recommend Google plus emailed link.
2. Who can sign up: anyone with the link, or only people you invite.
3. Uploaded decks: sync them too, or keep them per device for now. I recommend per device first, because decks with images are large and need file storage.
4. Sign-in optional or required. I recommend optional.

## Build steps, in order

1. Create the Supabase project in your account (needs your OK; I can do it through the connector).
2. Add two tables: one for study data per person per deck, one for settings. Lock them so each person can only see their own rows.
3. Build the sign-in pop-up and the signed-in state in the top bar.
4. Sync: the device stays the working copy, so studying stays instant and works offline. Changes upload after each answer; the latest copy downloads when the app opens.
5. Merge rule when two devices disagree: for each card, the most recent review wins.
6. First sign-in merge, sign out, and delete account.
7. Setup you do once, with my guidance: add the site address to Supabase, add two public settings to Netlify, and create a Google sign-in key if you choose Google.
8. Tests for the merge rule, then a real check with two browsers signed in to the same account.
9. A short privacy note in the app: what is stored (email and study data) and how to delete it.

## Risks to know about

- A free Supabase project can pause after a period with no use and has to be woken from its dashboard.
- Emailed sign-in links are limited to a few per hour on the built-in mail sender. Fine for a few people, not for a class.
- Studying the same deck offline on two devices can overwrite some answers; the per-card rule keeps that loss small.

## Size of the work

- Sign-in plus progress sync is one focused build.
- Syncing uploaded decks is a separate, later piece.

## To start

- Your answers to the four decisions.
- Your OK to create the Supabase project.
