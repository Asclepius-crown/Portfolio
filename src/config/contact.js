/**
 * Contact configuration.
 *
 * EMAIL — set VITE_CONTACT_EMAIL in a local .env file, for example:
 *   VITE_CONTACT_EMAIL=hello@example.com
 * Leave it empty to hide the email link, copy button and mailto fallback.
 *
 * ENDPOINT — the form posts JSON { name, email, subject, message, company } to
 * the same-origin Vercel function at /api/contact. Delivery is handled there by
 * Resend with server-only secrets; nothing private is exposed to the browser.
 *
 * SECURITY — Vite exposes every VITE_* value to the browser. Never put an API
 * key, SMTP credential or private key here.
 */
export const contactConfig = {
  email: import.meta.env.VITE_CONTACT_EMAIL?.trim() ?? '',
  endpoint: '/api/contact',
  availability: 'Available for freelance work',
  socials: {
    github: 'https://github.com/Asclepius-crown',
    linkedin: 'https://www.linkedin.com/in/amit-raj-5a5a8829a/',
  },
}
