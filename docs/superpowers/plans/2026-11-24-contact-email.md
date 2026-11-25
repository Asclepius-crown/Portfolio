# Contact Email System Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the existing contact form deliver messages through an authenticated Vercel function and Resend, with real server-side spam protection.

**Architecture:** A single `api/contact.js` Vercel function validates input, rate-limits via Upstash (dev-only in-memory fallback), escapes content and calls the Resend Node SDK with a verified sender and visitor `replyTo`. The React form posts to the fixed same-origin `/api/contact` path; no secrets enter the bundle.

**Tech Stack:** Node.js serverless function, JavaScript only, `resend`, `@upstash/redis`, `@upstash/ratelimit`, React 19, Vite 8, Tailwind v4.

**Spec:** `docs/superpowers/specs/2026-11-24-contact-email-design.md`

## Global Constraints

- JavaScript only; strictly no TypeScript.
- Do not rebuild the site; do not change sections other than Contact's form/config.
- Verbatim copy: loading `Sending your message...`; success `Your message has been sent successfully. I'll get back to you soon.`; failure `Unable to send your message. Please try again or contact me through LinkedIn.`
- Fixed endpoint `POST /api/contact`; no `VITE_CONTACT_ENDPOINT`; no private `VITE_*` variable.
- No real credentials, no real delivery claim; mocked harness must send no real email.
- No rewrites in `vercel.json`.
- `.env` / `.env.*` ignored except `.env.example`.

## Review Focus

- **Untrusted HTML in any field** must never reach the email as markup — pin with an assertion that `<script>`/quotes are escaped in generated HTML and text.
- **Missing server config on Vercel** must fail closed (503) and never pretend success — pin with a harness case where Resend/Upstash env vars are absent and `VERCEL=1`.
- **Success only after provider acceptance** — pin with Resend 200 vs 500 cases and status/body assertions.
- **Honeypot and rate limit** must stop abuse before Resend is called — pin with assertions that Resend's fetch is not called for filled honeypot or over-limit requests.
- **Frontend secret leakage / broken form** — pin by grepping `dist/` for `RESEND_API_KEY` and by browser checks for empty initial fields, exact status text, preserved values on failure and cleared values on success.

---

### Task 1: Failing backend harness and dependencies

**Files:**
- Create (temp, outside repo): `verify-contact-api.mjs`
- Modify: `package.json`, `package-lock.json`

**Interfaces:**
- Produces: harness that imports the default export `handler(req, res)` from `api/contact.js` and drives 11 named cases with fake `req`/`res` and intercepted `globalThis.fetch`.

- [ ] **Step 1:** Write the harness with these cases and assertions: `valid` → 200 + Resend fetch called once with parsed body `{ from: CONTACT_FROM_EMAIL, to: CONTACT_TO_EMAIL, reply_to: visitor email, subject: "Portfolio Inquiry: Project inquiry" }` and escaped HTML/plain text; `missing name`, `invalid email`, `missing subject`, `empty message` → 400 with no Resend call; `oversized message` (>5000 chars) → 400; `unsupported method` → 405 + `Allow: POST`; `honeypot` → 200 with no Resend call; `rate limited` → 429 with no Resend call; `resend failure` → 502; `resend success` → 200; `missing config on Vercel` → 503.
- [ ] **Step 2:** Run `node "%TEMP%\opencode\verify-contact-api.mjs"`; expected RED: cannot resolve `api/contact.js`.
- [ ] **Step 3:** Install `resend @upstash/redis @upstash/ratelimit` with npm.
- [ ] **Step 4:** Confirm RED still fails for the missing handler only (dependency install is not the fix).

### Task 2: Implement the contact function

**Files:**
- Create: `api/contact.js`

**Interfaces:**
- Consumes: installed SDKs from Task 1.
- Produces: `export default async function handler(req, res)`; named exports `validateContact`, `escapeHtml`, `buildEmail` for direct unit assertions.

- [ ] **Step 1:** Implement `escapeHtml(value)` replacing `& < > " '` and `validateContact(body)` returning `{ value, errors }` for trimmed name (1–100), email (1–254 + pattern), subject (1–150), message (1–5000), honeypot `company` empty; reject non-object/non-string values.
- [ ] **Step 2:** Implement `buildEmail(value, timestamp)` returning `{ subject, html, text }` with all user fields escaped and server-generated ISO timestamp.
- [ ] **Step 3:** Implement `handler`: POST-only (405), JSON content-type (415), content-length >32 KB (413) and decoded JSON re-check, validation (400), honeypot silent 200, rate limit check (429), Resend send with verified from/to/replyTo (200), provider error (502), missing config (503); fixed error strings only.
- [ ] **Step 4:** Run the Task 1 harness; expected all cases GREEN.
- [ ] **Step 5:** Run `npm run lint`; expected no errors.

### Task 3: Persistent Upstash rate limiting

**Files:**
- Modify: `api/contact.js`

**Interfaces:**
- Consumes: `validateContact`, `escapeHtml`, `buildEmail`, `handler` from Task 2.
- Produces: same `handler` signature, now with a real Upstash sliding-window limiter in production/preview.

- [ ] **Step 1:** Add a lazily constructed `Ratelimit` using `Redis.fromEnv()` and `Ratelimit.slidingWindow(5, '1 h')` with prefix `portfolio-contact`; key from first `x-forwarded-for` entry or `x-real-ip`.
- [ ] **Step 2:** Use the dev-only in-memory fallback only when `!process.env.VERCEL && process.env.NODE_ENV !== 'production'`; add `shortcut: dev-only in-memory limiter, configure Upstash for any deployed environment`.
- [ ] **Step 3:** Fail closed with 503 when Upstash env vars are absent on Vercel; keep provider/config failures indistinguishable to the client.
- [ ] **Step 4:** Re-run the full Task 1 harness and `npm run lint`; expected GREEN.

### Task 4: Frontend integration and environment template

**Files:**
- Modify: `src/config/contact.js`, `src/components/ContactForm.jsx`, `.env.example`

**Interfaces:**
- Consumes: `POST /api/contact` contract from Task 2.
- Produces: fixed `contactConfig.endpoint = '/api/contact'`; empty initial values; optional hidden `company` honeypot field in the POST body.

- [ ] **Step 1:** Extend the browser harness with RED checks: the form posts to `/api/contact`, includes `company: ''`, all four fields are empty on load, exact three status strings appear, values survive a 500 response and clear only after 200, honeypot input is hidden from keyboard.
- [ ] **Step 2:** Run it; expected RED on the endpoint/body/copy assertions.
- [ ] **Step 3:** Remove `VITE_CONTACT_ENDPOINT` from config, set the fixed endpoint, add the honeypot input and body field, and set the three exact status strings. Preserve validation, duplicate guard, disabled button, labels and live region.
- [ ] **Step 4:** Rewrite `.env.example` with empty placeholders for `RESEND_API_KEY`, `CONTACT_TO_EMAIL`, `CONTACT_FROM_EMAIL`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `VITE_CONTACT_EMAIL`, `VITE_SITE_URL`; remove `VITE_CONTACT_ENDPOINT`.
- [ ] **Step 5:** Run the browser harness; expected GREEN.

### Task 5: Documentation and final verification

**Files:**
- Modify: `docs/DEPLOYMENT_GUIDE.md`

**Interfaces:**
- Consumes: all previous tasks.

- [ ] **Step 1:** Document Resend account/key/domain verification, Upstash setup, Vercel env vars, `vercel dev`, deployment, and a real delivery test with inbox verification; state clearly that mocked tests do not prove delivery.
- [ ] **Step 2:** Run `npm run build`, `npm run lint`, the backend harness and browser harness; expected all pass.
- [ ] **Step 3:** Grep `dist/` for `RESEND_API_KEY`, `re_` and `UPSTASH_REDIS_REST_TOKEN`; expected zero matches.
- [ ] **Step 4:** Confirm `vercel.json` still has no rewrites and only Contact/config/docs/env files changed.
