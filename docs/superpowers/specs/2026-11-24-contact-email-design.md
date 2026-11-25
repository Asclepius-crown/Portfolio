# Contact email system — design

## Intent and why

Make the existing contact form actually deliver inquiries through a Vercel
serverless function and Resend, without redesigning the form or exposing secrets
to the browser. Today the form posts to a configurable `VITE_CONTACT_ENDPOINT`,
which is empty by default, so nothing can be delivered. The backend must be
safe against bots, oversized payloads and header manipulation, and it must only
report success after Resend accepts the message.

## Goals

- `POST /api/contact` from the existing React form; no external endpoint config.
- Resend SDK called only in `api/contact.js` with server-side env vars.
- Server-side validation, HTML escaping, honeypot, persistent rate limiting, body cap.
- Exact loading/success/failure copy from the brief; preserve values on failure.
- Documented Resend setup and a real-delivery test procedure.

## Non-goals / anti-goals

- No rebuild, redesign, or changes to Hero/About/Skills/Projects/Services/Playground/Footer.
- No TypeScript, no new frontend framework, no client-side Resend call.
- No fabricated credentials, no invented verified domain, no claim of real delivery.
- No Vercel deployment performed by this work.

## Constraints

- JavaScript only; React 19, Vite 8, Tailwind v4, existing Framer Motion/Lucide.
- Dependencies to install in this work: `resend`, `@upstash/redis`, `@upstash/ratelimit`.
  (My call: the design previously said "installed"; that was wrong.)
- Private env names: `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL`,
  `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`. Public: `VITE_CONTACT_EMAIL`,
  `VITE_SITE_URL`. No private `VITE_*` variable anywhere.
- `.env` and `.env.*` remain gitignored except `.env.example`.
- `vercel.json` stays minimal; `api/` is auto-detected, no rewrites.

## Approaches considered

1. **Upstash Redis rate limit (chosen)** — managed persistent store, free tier,
   serverless-native SDK. Costs one external account and two small deps. Without
   it, a serverless in-memory counter resets per instance and is unreliable.
2. **Document-only rate limiting** — no deps, but does not meet the explicit
   requirement for a working limiter in code.
3. **In-memory Map** — rejected: explicitly ruled out by the brief.

## Decided implementation

- `api/contact.js` exports the Vercel handler. POST only → `405` + `Allow: POST`
  for other methods. Require `Content-Type: application/json` → `415`.
- Reject `Content-Length > 32 KB` → `413` and cap decoded field lengths again.
- Validate `name` (1–100), `email` (1–254, basic pattern), `subject` (1–150),
  `message` (1–5000); trim and reject empty/whitespace-only → `400`.
- Honeypot `company` must be empty. If filled, return `200` and silently skip the
  email so bots see no signal (the worker never sees a success it should trust;
  nothing is actually delivered). This keeps real users' visible copy unchanged.
- Rate limit by trusted Vercel IP header (`x-forwarded-for` first entry),
  sliding window 5 requests/hour, key prefix per function. Upstash env missing
  on Vercel (Production **or Preview**) → `503` generic "temporarily unavailable"
  (fail closed). The in-memory fallback is only for plain local development
  where `process.env.VERCEL` is unset and `NODE_ENV !== 'production'`, with a
  `shortcut:` comment. My call: never run an unreliable counter on any Vercel
  deployment.
- `Resend` is constructed lazily from `process.env.RESEND_API_KEY`. Send uses
  `from: CONTACT_FROM_EMAIL`, `to: CONTACT_TO_EMAIL`, `replyTo: visitor email`,
  `subject: "Portfolio Inquiry: <subject>"`, escaped HTML and plain text, plus a
  server-generated ISO timestamp. Never use the visitor address as `from`.
- Provider failure → `502` generic message; missing server config → `503`.
  Responses contain only fixed strings; no stack traces, keys or input echoed.
  Server logs never include env values or message bodies.
- `src/config/contact.js`: remove `VITE_CONTACT_ENDPOINT`; set
  `endpoint: '/api/contact'`. Keep email/socials/availability unchanged.
- `src/components/ContactForm.jsx`: post to that fixed path, add hidden honeypot
  input and include it in the JSON body. Use the three exact status strings.
  Keep client validation, duplicate guard, disabled submit, value preservation,
  labels, `aria-invalid` and live region. Fields start empty; no default values.
- `.env.example`: empty placeholders for all server vars + Upstash vars, keep
  `VITE_SITE_URL`/`VITE_CONTACT_EMAIL`, remove `VITE_CONTACT_ENDPOINT`.
- `docs/DEPLOYMENT_GUIDE.md`: Resend account → API key → verified sending domain
  → env vars → `vercel dev` → deploy → real delivery test; document that mocked
  tests prove wiring only, not delivery.

## Testing

No test runner is configured. A throwaway harness in `%TEMP%` invokes the real
handler with fake `req`/`res` objects and intercepts `globalThis.fetch` for
Resend/Upstash endpoints. It covers exactly these 11 cases from the brief:
(1) valid submission, (2) missing name, (3) invalid email, (4) missing subject,
(5) empty message, (6) oversized message, (7) unsupported HTTP method,
(8) honeypot submission, (9) rate-limit response, (10) Resend API failure,
(11) successful Resend API response. It asserts that success is only returned
when the provider accepts the message. It sends **no** real email and uses no
real key. The harness is evidence of wiring, not delivery.

Verbatim UI copy from the brief (already in the spec, not inferred):

- Loading: `Sending your message...`
- Success: `Your message has been sent successfully. I'll get back to you soon.`
- Failure: `Unable to send your message. Please try again or contact me through LinkedIn.`

## Left to the owner

Real `RESEND_API_KEY`, verified `CONTACT_FROM_EMAIL`, `CONTACT_TO_EMAIL`, Upstash
credentials, Vercel env configuration, one real test submission and inbox check.
