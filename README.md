# UP Academy

The website for United Porte staff training. People sign in with Google, and new people get in once an admin approves them.

This repository is public because GitHub Pages needs it to be. It holds only the empty pages: the course, the 1C trainer, the deck links, accounts and grades all come from a Google web app after sign-in. **Never put course content here.**

- `config.js` holds the two addresses that connect the site to Google.
- After changing any file, run `node tools/bump.mjs` before committing, so browsers fetch the new version.
