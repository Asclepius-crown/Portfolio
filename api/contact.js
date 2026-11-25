import { Resend } from 'resend'
import { Ratelimit } from '@upstash/ratelimit'
import { Redis } from '@upstash/redis'

const MAX_BODY_BYTES = 32 * 1024
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const LIMITS = { name: 100, email: 254, subject: 150, message: 5000 }
const devAttempts = new Map()
let upstashLimiter

// shortcut: dev-only in-memory limiter, configure Upstash for any deployed environment
function checkDevRateLimit(identifier) {
  const now = Date.now()
  const hour = 60 * 60 * 1000
  const attempts = (devAttempts.get(identifier) ?? []).filter((time) => now - time < hour)
  if (attempts.length >= 5) {
    devAttempts.set(identifier, attempts)
    return false
  }
  attempts.push(now)
  devAttempts.set(identifier, attempts)
  return true
}

function getUpstashLimiter() {
  if (!process.env.UPSTASH_REDIS_REST_URL || !process.env.UPSTASH_REDIS_REST_TOKEN) return null
  upstashLimiter ??= new Ratelimit({
    redis: Redis.fromEnv(),
    limiter: Ratelimit.slidingWindow(5, '1 h'),
    prefix: 'portfolio-contact',
    analytics: false,
  })
  return upstashLimiter
}

async function allowRequest(identifier) {
  if (process.env.VERCEL || process.env.NODE_ENV === 'production') {
    const limiter = getUpstashLimiter()
    if (!limiter) return false
    try {
      const { success } = await limiter.limit(identifier)
      return success
    } catch {
      return false
    }
  }
  return checkDevRateLimit(identifier)
}

function clientIp(req) {
  const forwarded = req.headers['x-forwarded-for']
  if (typeof forwarded === 'string' && forwarded.length) return forwarded.split(',')[0].trim()
  return req.headers['x-real-ip'] ?? 'unknown'
}

export function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

export function validateContact(body) {
  const value = {}
  const errors = {}
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { value, errors: { body: 'Invalid request body.' } }
  }

  for (const [field, max] of Object.entries(LIMITS)) {
    const raw = body[field]
    if (typeof raw !== 'string') {
      errors[field] = `Please provide a valid ${field}.`
      continue
    }
    const trimmed = raw.trim()
    if (!trimmed || trimmed.length > max) {
      errors[field] = `Please provide a valid ${field} (max ${max} characters).`
      continue
    }
    // subject becomes a MIME header; strip line breaks to prevent injection
    value[field] = field === 'subject' ? trimmed.replace(/[\r\n]+/g, ' ') : trimmed
  }

  if (value.email && !EMAIL_PATTERN.test(value.email)) {
    errors.email = 'Please enter a valid email address.'
  }
  if (typeof body.company === 'string' && body.company) {
    value.company = body.company
  }
  return { value, errors }
}

export function buildEmail(value, timestamp) {
  const rows = [
    ['Name', value.name],
    ['Email', value.email],
    ['Subject', value.subject],
    ['Project description', value.message],
    ['Submitted at', timestamp],
  ]
  const htmlRows = rows
    .map(([label, item]) => `<tr><td style="padding:8px 12px 8px 0;color:#555;vertical-align:top">${label}</td><td style="padding:8px 0;color:#111;white-space:pre-wrap">${escapeHtml(item)}</td></tr>`)
    .join('')

  return {
    subject: `Portfolio Inquiry: ${value.subject}`,
    html: `<div style="font-family:Arial,Helvetica,sans-serif;color:#111;line-height:1.5"><h2 style="margin:0 0 16px;font-size:20px">New portfolio inquiry</h2><table style="border-collapse:collapse;width:100%;max-width:640px">${htmlRows}</table></div>`,
    text: rows.map(([label, item]) => `${label}: ${item}`).join('\n'),
  }
}

function fail(res, status, message, extra = {}) {
  return res.status(status).json({ success: false, error: message, ...extra })
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return fail(res, 405, 'Method not allowed.')
  }
  if (!String(req.headers?.['content-type'] ?? '').includes('application/json')) {
    return fail(res, 415, 'Content-Type must be application/json.')
  }

  const rawSize = typeof req.body === 'string'
    ? Buffer.byteLength(req.body)
    : Buffer.byteLength(JSON.stringify(req.body ?? {}))
  const declaredSize = Number(req.headers?.['content-length'] ?? 0)
  if (declaredSize > MAX_BODY_BYTES || rawSize > MAX_BODY_BYTES) {
    return fail(res, 413, 'Request body is too large.')
  }

  let body = req.body
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body)
    } catch {
      return fail(res, 400, 'Invalid JSON body.')
    }
  }

  const { value, errors } = validateContact(body)
  if (Object.keys(errors).length) {
    return fail(res, 400, 'Please check the highlighted fields.', { fields: Object.keys(errors) })
  }
  const configured = process.env.RESEND_API_KEY && process.env.CONTACT_FROM_EMAIL && process.env.CONTACT_TO_EMAIL
  const upstashConfigured = process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN
  if (!configured || (process.env.VERCEL && !upstashConfigured)) {
    return fail(res, 503, 'Contact form is temporarily unavailable. Please try again later.')
  }
  if (value.company) return res.status(200).json({ success: true })
  if (!(await allowRequest(clientIp(req)))) {
    res.setHeader('Retry-After', '3600')
    return fail(res, 429, 'Too many requests. Please try again later.')
  }

  const email = buildEmail(value, new Date().toISOString())
  try {
    const resend = new Resend(process.env.RESEND_API_KEY)
    const { error } = await resend.emails.send({
      from: process.env.CONTACT_FROM_EMAIL,
      to: process.env.CONTACT_TO_EMAIL,
      replyTo: value.email,
      subject: email.subject,
      html: email.html,
      text: email.text,
    })
    if (error) throw new Error('Resend rejected the message')
    return res.status(200).json({ success: true })
  } catch {
    // Never log the key, request body or provider internals.
    return fail(res, 502, 'Unable to send your message right now. Please try again later.')
  }
}
