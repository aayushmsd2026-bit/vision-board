# Our someday: rules for changing this site

Two people use this board with real, private records. The records live in Firestore
(project `our-someday-d917a`), not in this repository. Changing files here changes the look only.

## Never lose their records
- Only ADD fields. Never rename, remove or change the meaning of a stored field. Old records must open without them.
- Never run anything that deletes or rewrites records in bulk. No migrations without asking the owner first.
- "Remove" in the app only sets `gone` (a time). The record stays in the bin until they delete it there.
- Starter stamps have `starter: true`. Any change through `change()` clears it, so "Remove all starters" cannot take real work.
- Do not loosen `firestore.rules`. The real emails are only in the Firebase console. Never write names or emails in this public repository.

## What is stored
- `cards/{id}`: title, words, area, when (`Someday` or `YYYY-MM`), ink, art, size, photo, ratio, x, y, z, tilt, pins `{red, blue}`, by, made, notes `[{by, text, at}]`, steps `{id: {t, d, at} | null}`, cost, saved, link, done (`YYYY-MM-DD` | null), donePhoto, doneRatio, doneWords, starter, gone, why, habit `{t, n}` | null (n = times a week, 7 = every day), reveal (`false` turns the picture effect off)
- `logs/{cardId}`: red `{YYYY-MM-DD: true|false}`, blue (habit days, written with merge)
- `photos/{id}`: data (JPEG data URL under 700 kB), w, h
- `people/{red|blue}`: uid, name
- `board/main`: title, areas, seeded
- `daily/{YYYY-MM-DD}`: q, red, blue
- `planes/{red|blue}`: text, at. `presence/{red|blue}`: at

`red` and `blue` are the two people. Keys in `ART` and `INKS` (art.js) are saved in cards: add new ones, never rename or remove.

## Releasing
1. Test with an empty `apiKey` in a local copy of `config.js` (sample board, saves nothing).
2. Run `./release.sh`, commit, push to `main`. GitHub Pages publishes it in about a minute.
