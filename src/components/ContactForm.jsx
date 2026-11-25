import { useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, LoaderCircle } from 'lucide-react'
import { contactConfig } from '../config/contact'

const FIELDS = [
  {
    name: 'name',
    label: 'Full Name',
    type: 'text',
    autoComplete: 'name',
    placeholder: 'Your name',
  },
  {
    name: 'email',
    label: 'Email Address',
    type: 'email',
    autoComplete: 'email',
    placeholder: 'you@example.com',
  },
  {
    name: 'subject',
    label: 'Subject',
    type: 'text',
    autoComplete: 'off',
    placeholder: 'What is this about?',
  },
]

const EMPTY = { name: '', email: '', subject: '', message: '' }
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function validate(values) {
  const errors = {}
  if (!values.name.trim()) errors.name = 'Please enter your full name.'
  if (!values.email.trim()) {
    errors.email = 'Please enter your email address.'
  } else if (!EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address.'
  }
  if (!values.subject.trim()) errors.subject = 'Please enter a subject.'
  if (!values.message.trim()) errors.message = 'Please describe your project.'
  return errors
}

export default function ContactForm() {
  const [values, setValues] = useState(EMPTY)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState({ kind: 'idle', text: '' })
  const submitting = useRef(false)
  const honeypot = useRef(null)

  const update = (key) => (event) => {
    const value = event.target.value
    setValues((current) => ({ ...current, [key]: value }))
    if (errors[key]) setErrors((current) => ({ ...current, [key]: undefined }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (submitting.current) return

    const nextErrors = validate(values)
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length) {
      setStatus({
        kind: 'error',
        text: 'Please fix the highlighted fields before sending.',
      })
      return
    }

    submitting.current = true
    setStatus({ kind: 'sending', text: 'Sending your message...' })
    try {
      const response = await fetch(contactConfig.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: values.name.trim(),
          email: values.email.trim(),
          subject: values.subject.trim(),
          message: values.message.trim(),
          company: honeypot.current?.value ?? '',
        }),
      })
      if (!response.ok) throw new Error(`Request failed: ${response.status}`)
      setValues(EMPTY)
      setStatus({ kind: 'success', text: "Your message has been sent successfully. I'll get back to you soon." })
    } catch {
      setStatus({
        kind: 'error',
        text: 'Unable to send your message. Please try again or contact me through LinkedIn.',
      })
    } finally {
      submitting.current = false
    }
  }

  return (
    <form data-contact-form onSubmit={handleSubmit} noValidate className="min-w-0">
      <input ref={honeypot} type="hidden" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      {FIELDS.map(({ name, label, type, autoComplete, placeholder }) => (
        <div key={name} className="border-b border-[var(--line)]">
          <label
            htmlFor={`contact-${name}`}
            className="eyebrow block pt-6 transition-colors duration-300"
          >
            {label}
          </label>
          <input
            id={`contact-${name}`}
            name={name}
            type={type}
            autoComplete={autoComplete}
            placeholder={placeholder}
            value={values[name]}
            onChange={update(name)}
            aria-invalid={Boolean(errors[name])}
            aria-describedby={errors[name] ? `contact-${name}-error` : undefined}
            className="min-h-12 w-full border-b border-transparent bg-transparent py-3 text-base text-[var(--text)] outline-none transition-colors duration-300 placeholder:text-[var(--muted)] focus:border-[var(--accent)]"
          />
          {errors[name] && (
            <p
              id={`contact-${name}-error`}
              className="pb-3 text-xs text-[var(--error)]"
            >
              {errors[name]}
            </p>
          )}
        </div>
      ))}

      <div className="border-b border-[var(--line)]">
        <label
          htmlFor="contact-message"
          className="eyebrow block pt-6 transition-colors duration-300"
        >
          Project Description
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={4}
          placeholder="Tell me about your idea…"
          value={values.message}
          onChange={update('message')}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? 'contact-message-error' : undefined}
          className="min-h-28 w-full resize-y border-b border-transparent bg-transparent py-3 text-base text-[var(--text)] outline-none transition-colors duration-300 placeholder:text-[var(--muted)] focus:border-[var(--accent)]"
        />
        {errors.message && (
          <p id="contact-message-error" className="pb-3 text-xs text-[var(--error)]">
            {errors.message}
          </p>
        )}
      </div>

      <div className="mt-8 flex flex-wrap items-center gap-5">
        <button
          type="submit"
          disabled={status.kind === 'sending'}
          className="button button--solid group min-h-12 px-6 disabled:cursor-wait disabled:opacity-60"
        >
          {status.kind === 'sending' ? 'SENDING…' : 'SEND MESSAGE'}
          {status.kind === 'sending' ? (
            <LoaderCircle size={16} strokeWidth={1.7} className="motion-safe:animate-spin" aria-hidden="true" />
          ) : (
            <ArrowUpRight size={16} strokeWidth={1.7} aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1" />
          )}
        </button>
        <div aria-live="polite" aria-atomic="true" className="min-w-0 flex-1">
          <AnimatePresence mode="wait" initial={false}>
            {status.kind !== 'idle' && (
              <motion.p
                key={`${status.kind}-${status.text}`}
                role={status.kind === 'error' ? 'alert' : 'status'}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.3 }}
                className={`text-sm leading-relaxed ${status.kind === 'error' ? 'text-[var(--error)]' : 'text-[var(--muted)]'}`}
              >
                {status.text}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>
    </form>
  )
}
