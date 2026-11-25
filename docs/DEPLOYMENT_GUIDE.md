# Deployment guide — Amit Raj portfolio

## Local setup

Requires Node.js 20+ and npm. The Vercel CLI is needed only to run the contact
API function locally.

```bash
npm install
cp .env.example .env       # optional; fill in only what is known
npm run dev                # http://localhost:5173 (frontend only)
```

## Build and preview

```bash
npm run lint
npm run build
npm run preview -- --port 4173 --strictPort
```

`dist/` is the production output. No test script is configured in this project
(`package.json` has no `test` script); the API and form are verified with
throwaway CDP/handler harnesses kept outside the repository.

`npm run dev` and `npm run preview` serve only the static frontend. They do **not**
run `/api/contact`. To exercise the real function locally, use `vercel dev`
(see below).

## Environment variables

Vite embeds every `VITE_*` value in the browser bundle. **Never put SMTP
credentials, API keys or private tokens in a `VITE_*` variable.**

### Public (Vite, browser-visible)

| Variable | Required | Purpose |
| --- | --- | --- |
| `VITE_SITE_URL` | No | Real deployed HTTPS origin (e.g. `https://your-domain.example`). Enables canonical, `og:url`, `og:image`, `twitter:url`, sitemap entries and the `Sitemap` line in `robots.txt`. Left blank until a domain is known; nothing is invented. |
| `VITE_CONTACT_EMAIL` | No | Public contact email. Enables the `mailto:` link and copy button. Leave blank to hide both. |

### Server-only (Vercel function, never in the bundle)

| Variable | Required | Purpose |
| --- | --- | --- |
| `RESEND_API_KEY` | Yes | Resend API key used by `api/contact.js` to send mail. |
| `CONTACT_FROM_EMAIL` | Yes | Verified Resend sender address. Must be on a domain you verified in Resend. |
| `CONTACT_TO_EMAIL` | Yes | Inbox that receives inquiries. |
| `UPSTASH_REDIS_REST_URL` | Yes | Upstash Redis REST URL for persistent rate limiting. |
| `UPSTASH_REDIS_REST_TOKEN` | Yes | Upstash Redis REST token for persistent rate limiting. |

See `.env.example` for the annotated template. `.gitignore` excludes `.env` and
`.env.*` (except the example file). On Vercel, add the five server variables
under **Project Settings → Environment Variables** for Production and Preview.
The function fails closed with `503` on any Vercel deployment if they are
missing; an in-memory rate limiter exists only for plain local development.

## Contact email setup

1. Create a Resend account at <https://resend.com>.
2. Create an API key at <https://resend.com/api-keys> and copy it into
   `RESEND_API_KEY`.
3. Add and verify a sending domain under **Domains** in Resend. Use an address on
   that domain for `CONTACT_FROM_EMAIL`. Do not use the visitor's address as
   `from` — it is passed as `replyTo` instead.
4. Choose the receiving inbox for `CONTACT_TO_EMAIL`.
5. Create an Upstash Redis database (REST API, preferably in the same region as
   the Vercel function) and copy its URL and token into the two Upstash
   variables. This backs the 5-requests-per-hour-per-IP sliding window.
6. Add all five server variables locally in `.env` for `vercel dev`, and to the
   Vercel project for deployed Previews and Production.

## Running the full stack locally

```bash
npm i -g vercel
vercel link                 # link to the Vercel project
vercel dev                  # frontend + /api/contact on http://localhost:3000
```

`vercel dev` reads `.env` and invokes `api/contact.js`, so it is the only local
mode in which an end-to-end submission can succeed. Plain `npm run dev` will
return a 404 for `/api/contact`.

## Vercel deployment

`vercel.json` sets:

- Framework: Vite
- Build command: `npm run build`
- Output directory: `dist`
- No rewrite rules — this is a single-page site with hash anchors and no client-side router.

`api/` is auto-detected by Vercel as serverless functions; no rewrite or route
configuration is needed.

Steps:

1. Import the repository into Vercel and accept the detected Vite settings.
2. Add all environment variables above under **Project Settings → Environment
   Variables** for Production (and Preview if needed).
3. Deploy. Confirm `/robots.txt`, `/sitemap.xml`, `/favicon.svg`, the lazy-loaded
   3D chunks, and `POST /api/contact` behave as expected.
4. After the first deployment, set `VITE_SITE_URL` to the real origin and
   redeploy so canonical/OG URLs and the sitemap are correct.

HTTPS is provided by Vercel. There are no absolute-path asset assumptions beyond
Vite's default root `/`, which matches a Vercel root deployment.

## Contact form behaviour

The form posts JSON `{ name, email, subject, message, company }` to the
same-origin `/api/contact` function. It validates required fields and email
format in the browser, prevents duplicate submissions, preserves entered values
on failure, and clears them only after a real success response.

`api/contact.js` re-validates everything server-side (types, trimmed values,
length caps, email format), caps the request body at 32 KB, escapes all
user-controlled content in the HTML email, ignores honeypot submissions, and
rate-limits by client IP with Upstash. It returns `405` for non-POST methods,
`415` for non-JSON content, `413` for oversized bodies, `400` for validation
errors, `429` when rate-limited, `502` on provider failure and `503` when server
configuration is missing or unavailable. Responses contain only fixed strings —
no keys, input echoes or stack traces.

### Verifying real delivery

Mocked harness tests prove the wiring only; they do **not** prove that an email
was delivered. After configuring real credentials and a verified domain:

1. Run `vercel dev` with the server variables in `.env`, or deploy to a Preview
   with those variables set.
2. Open the contact form, submit a real inquiry using a mailbox you control.
3. Confirm the UI shows `Your message has been sent successfully. I'll get back to you soon.`
4. Check `CONTACT_TO_EMAIL` for the message with subject
   `Portfolio Inquiry: <your subject>`, and confirm `replyTo` is your visitor
   address so a reply reaches you.
5. Submit six times from the same IP; the sixth must be rejected with `429`.

## Known limitations

- No real email has ever been sent in any test in this repository. A real
  delivery test must be performed by the owner after credentials and a verified
  Resend domain are configured; this guide does not claim one happened.
- No real credentials, verified sender domain or production domain were available
  during implementation, so none are stored here.
- The in-memory rate limiter is a development-only fallback and must never be
  relied on in a deployed environment.
- LinkedIn returns HTTP 999 to command-line requests (bot protection), so that URL
  could not be verified by `curl`; the profile URL is the one supplied in the brief.
- `VITE_SITE_URL` must be set after deployment for canonical/OG/sitemap data to be useful.
- The design reference site was not visually reviewed; the established local design
  system was preserved.
