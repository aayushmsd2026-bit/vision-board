# Our someday

A private vision board for two people, made to look like your own post office. Every dream is a stamp.

- Setup: see `SETUP.md`
- The page is public. The content is not: it is in Firestore, locked by `firestore.rules`.
- Without values in `config.js`, the site shows a sample board and saves nothing.
- Static site, no build step. `app.js` is the screens, `store.js` is saving and sync, `art.js` draws the stamp pictures.
- `vendor/firebase.js` is the official Firebase web SDK 13.5.1 in one file.
