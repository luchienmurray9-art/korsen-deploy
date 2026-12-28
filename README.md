# korsen.co.za

Static ResidueGate site for Cloudflare Pages project `korsen`.

## What goes where

**Cloudflare Pages (`korsen`)** — upload the site root files plus `functions/`:

- `index.html`, `styles.css`, `app.js`
- `privacy.html`, `terms.html`
- `CNAME`, `favicon.svg`, `favicon.png`, `korsen-logo.svg`
- `walkthrough.mp4`, `walkthrough-poster.png`
- `_routes.json`, `wrangler.jsonc`
- `functions/api/risk-check.ts`

Dashboard drag-and-drop Direct Upload does **not** compile Pages Functions. Deploy Pages with Wrangler from the repo root so `functions/` is compiled, and upload a static directory that excludes `worker/`:

```sh
rm -rf .pages-dist && mkdir .pages-dist
cp index.html styles.css app.js privacy.html terms.html CNAME \
  favicon.svg favicon.png korsen-logo.svg walkthrough.mp4 \
  walkthrough-poster.png _routes.json .pages-dist/
npx wrangler pages deploy .pages-dist --project-name korsen
```

Do **not** upload `worker/` as Pages static assets.

**Standalone Worker** — deploy separately:

```sh
cd worker/risk-check-mailer
npm install
npx wrangler deploy
```

Then bind Pages `MAILER` to the Worker `korsen-risk-check-mailer`.

The intake modal posts JSON to `POST /api/risk-check`. The Pages Function validates the payload and forwards it to the mailer Worker, which sends the email through Cloudflare Email Sending.
