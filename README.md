# flashcardx

A small Anki-style study app for reviewer decks. Everything runs in the browser: no account, no server.

## Run it

```bash
npm install
npm run dev        # then open http://localhost:3000
```

`npm run build && npm start` serves the production build. `npm test` runs the scheduler tests.

## Use it on a phone or iPad

With the phone on the same Wi-Fi as this computer:

```bash
npm run build && npm start
```

Then open `http://<this computer's IP address>:3000` on the phone (on a Mac the IP is under System Settings, Wi-Fi, Details). Use the production build for this: the dev server refuses requests from other devices by default.

## What it does

- Two decks ship inside the app (`public/decks/`): Clinical Chemistry 1 (458 cards) and Clear Copy (505 cards).
- Tap an option to answer; the reviewer's answer turns green, a wrong pick turns red. Then rate the card Again / Hard / Good / Easy and it comes back after the interval shown on the button.
- Cards with no options are flip cards: Show answer, then rate.
- Every card is ready to study by default. Settings can set a daily limit of new cards instead; with a limit on, "Study all new cards" on the deck page lifts it for the day.
- Undo takes back the last rating.
- Flag a card, add your own note, or correct its answer with Flag and Edit on the card.
- Each deck has a page with its progress (not started, learning, reviewing, known well), the cards missed today, the ten cards missed most, and the flagged cards, each with a button to go back over them. That review does not change the schedule.
- Rename a deck from its page.
- Settings: no daily limit or a number of new cards a day, shuffle new cards, shuffle answer options (options that point at each other, like "All of the above", keep their order).
- Add deck loads any Anki `.apkg` file. Decks made elsewhere are flip cards.
- Keyboard: `A`-`J` pick an option, `Space` shows the answer or moves on, `1`-`4` rate, `U` undoes, `Esc` goes back.

## Where things live

- `app/`: only what Next.js needs: the page, the layout and the global styles.
- `components/`: everything on screen. `app.tsx` loads the decks and decides which screen shows.
  - `home/`: the home page: greeting, deck labels, settings, help center, shared-deck pop-up.
  - `deck/`: one deck's page, card search and sharing.
  - `study/`: studying, reviewing missed and flagged cards, and the finish screen.
  - `card/`: the card itself, the answer and note editor, and the form for your own cards.
  - `illustrations/`: every drawing.
  - `ui/`: shared pieces: pop-ups, the logo, the opening screen, offline support.
- `lib/`: the logic, with no screens in it. `apkg.ts` reads Anki files, `srs.ts` schedules reviews, `store.ts` saves decks and progress, `cards.ts` has the card helpers, `share.ts` makes links and files.
- `tests/`: checks for `lib/`. Run them with `npm test`.
- `public/`: files served as they are: the built-in decks, icons, the offline worker, and `sqljs/` (sql.js 1.17.0, copied from `node_modules/sql.js/dist`).
- To ship another deck, put the `.apkg` in `public/decks/` and add a line to `public/decks/manifest.json`. Bump `version` there to make browsers re-read a deck you replaced.

## Limits

- Decks and progress stay in the browser they were used in. A phone and a laptop each keep their own progress.
- `.apkg` files exported in Anki's newer format are refused with a message: export with "Support older Anki versions" ticked.

## Deploy to Netlify

Putting the app on Netlify gives you a web address that works from any phone or computer. The free plan is enough. The settings are already in `netlify.toml`, so there is nothing to configure.

Build the app first. This creates a folder called `out` that holds the whole site:

```bash
npm install
npm run build
```

Then pick one of these:

1. **Drag and drop.** Sign in at <https://app.netlify.com/drop> and drag the `out` folder onto the page. To update the site later, run `npm run build` again and drag the new `out` folder onto the drop area at the bottom of the site's Deploys page.
2. **One command.** Run `npx netlify-cli deploy --prod` in this folder. The first time, it opens the browser so you can log in and asks whether to create a new project: say yes. It builds and uploads for you. Run the same command again to update.
3. **From Git.** Push this folder to GitHub, then in Netlify choose Add new project, Import an existing project, and pick the repository. Keep the settings Netlify fills in (build command `npm run build`, publish directory `out`). Every push updates the site.

Good to know:

- Study progress and added decks stay in the browser they were made in. The deployed site starts empty on each device, and nothing you studied on this computer moves over.
- Drag and drop uploads only the `out` folder, so the caching and security headers in `netlify.toml` are not applied. The app works the same; the other two ways apply them.
- To change the decks that ship with the app, edit `public/decks/` as described above, build again and redeploy.
