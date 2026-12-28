# korsen-risk-check-mailer

Standalone Cloudflare Worker that sends Free 20-COA Risk Check (and founding-pilot) intake emails.

Cloudflare Pages Functions cannot hold a `send_email` binding, so the Pages Function at `POST /api/risk-check` validates the form and forwards the payload to this Worker through the `MAILER` service binding.

## What this Worker does

- Accepts `POST /send` from the Pages Function only (no public `workers.dev` route).
- Re-validates required fields, email format, and the hidden honeypot.
- Sends one transactional email:
  - from `noreply@korsen.co.za`
  - to `hello@korsen.co.za`
  - `replyTo` set to the submitter
  - both `text` and `html` bodies
- Uses the Email Sending binding:

```ts
await env.EMAIL.send({ to, from, replyTo, subject, text, html });
```

## Deploy

1. Onboard `korsen.co.za` to Cloudflare Email Sending and confirm `hello@korsen.co.za` can receive mail. On the Workers Free plan, Email Sending can deliver only to verified destination addresses.
2. Deploy this Worker from this directory:

```sh
npm install
npx wrangler deploy
```

3. Bind the Pages project `korsen` to this Worker:
   - Variable name: `MAILER`
   - Service: `korsen-risk-check-mailer`
4. Deploy the Pages site with Wrangler so `functions/` is compiled. Dashboard drag-and-drop Direct Upload does not compile Pages Functions.

Do not upload this `worker/` directory as part of the Pages static asset bundle.
