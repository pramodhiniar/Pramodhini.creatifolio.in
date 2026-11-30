# Pramodhini — portfolio

Static site, no build step. Netlify serves this folder as-is (`netlify.toml` handles routing).

- `index.html` + `app.js`: the one-page shell. The song lives here, so it never restarts between pages.
- `pages/`: each screen (desktop + phone versions). Phones get the phone version automatically.
- `assets/`: art, fonts (Fraunces + Inter, OFL), song, screenshots.

URLs: `/` home · `/brief` · `/heed` · `/freshmenu` · `/midpoint`
