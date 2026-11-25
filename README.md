# Portfolio

Personal portfolio for Amit Raj — creative developer and frontend engineer.

Built with React, Vite, Tailwind CSS v4, GSAP, Framer Motion and React Three Fiber.

## Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

## Contact form

The contact form posts to a Vercel serverless function (`api/contact.js`) that
sends mail through Resend and rate-limits requests with Upstash Redis. Copy
`.env.example` to `.env` and fill the server-only variables; never commit `.env`.

See `docs/DEPLOYMENT_GUIDE.md` for setup, deployment and the real-delivery test.
