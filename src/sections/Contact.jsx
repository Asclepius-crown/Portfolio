import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { ArrowUpRight, Check, Copy } from 'lucide-react'
import { gsap } from '../animations/gsapSetup'
import { revealOnScroll } from '../animations/sectionAnimations'
import { contactConfig } from '../config/contact'
import ContactForm from '../components/ContactForm'

const DETAILS = [
  ['Name', 'Amit Raj'],
  ['Location', 'India'],
  ['Role', 'Creative Developer & Frontend Engineer'],
]

export default function Contact() {
  const root = useRef(null)
  const copyTimer = useRef(null)
  const [copyState, setCopyState] = useState('idle')
  const reducedMotion = useMemo(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    [],
  )

  useEffect(() => () => clearTimeout(copyTimer.current), [])

  useLayoutEffect(() => {
    if (reducedMotion) return undefined

    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(root.current)

      revealOnScroll(q('[data-contact-heading-line]'), root.current, {
        start: 'top 88%',
        stagger: 0.09,
        y: 36,
      })
      revealOnScroll(q('[data-contact-intro]'), root.current)
      revealOnScroll(q('[data-contact-info]'), root.current, {
        stagger: 0.09,
        y: 20,
      })
      revealOnScroll(q('[data-contact-form]'), root.current, { y: 24 })
    }, root)

    return () => ctx.revert()
  }, [reducedMotion])

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(contactConfig.email)
      setCopyState('copied')
    } catch {
      setCopyState('failed')
    }
    clearTimeout(copyTimer.current)
    copyTimer.current = setTimeout(() => setCopyState('idle'), 2200)
  }

  return (
    <section
      id="contact"
      ref={root}
      aria-labelledby="contact-title"
      className="relative overflow-x-clip border-t border-[var(--line)] py-24 sm:py-32 lg:py-40"
    >
      <div className="shell">
        <div className="flex items-center gap-4">
          <span className="h-px w-8 bg-[var(--accent)]" />
          <p className="eyebrow">06 / CONTACT</p>
        </div>

        <h2
          id="contact-title"
          className="mt-8 font-display text-[clamp(2.5rem,8vw,7.5rem)] font-semibold leading-[0.92] tracking-[-0.06em] max-[479px]:text-[clamp(2.35rem,10vw,3rem)]"
        >
          <span className="block overflow-hidden pb-[0.06em]">
            <span data-contact-heading-line className="block">
              HAVE A PROJECT
            </span>
          </span>
          <span className="block overflow-hidden pb-[0.06em]">
            <span data-contact-heading-line className="block">
              IN MIND?
            </span>
          </span>
          <span className="mt-6 block overflow-hidden pb-[0.06em] text-[var(--muted)] sm:mt-8 lg:pl-[8vw]">
            <span data-contact-heading-line className="block">
              LET'S WORK
            </span>
          </span>
          <span className="block overflow-hidden pb-[0.06em] text-[var(--muted)] lg:pl-[8vw]">
            <span data-contact-heading-line className="block">
              TOGETHER.
            </span>
          </span>
        </h2>

        <p
          data-contact-intro
          className="mt-8 max-w-xl text-base leading-relaxed text-[var(--muted)] sm:text-lg"
        >
          Have an idea, a project or an opportunity? I'd love to hear about it. Let's create something meaningful together.
        </p>

        <div className="mt-16 grid gap-14 border-t border-[var(--line)] pt-12 lg:mt-24 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-24 lg:pt-16">
          <div className="min-w-0">
            <dl>
              {DETAILS.map(([label, value]) => (
                <div
                  key={label}
                  data-contact-info
                  className="border-b border-[var(--line)] py-5"
                >
                  <dt className="eyebrow">{label}</dt>
                  <dd className="mt-2 break-words text-lg sm:text-xl">{value}</dd>
                </div>
              ))}
            </dl>

            <p
              data-contact-info
              className="mt-7 flex flex-wrap items-center gap-3 text-sm text-[var(--muted)]"
            >
              <span className="h-2 w-2 shrink-0 rounded-full bg-[var(--accent)]" />
              {contactConfig.availability}
            </p>

            <div data-contact-info className="mt-10">
              <p className="eyebrow mb-4">ELSEWHERE</p>
              <ul className="space-y-3">
                <li>
                  <a
                    href={contactConfig.socials.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex min-h-11 items-center gap-2 break-all text-base transition-colors duration-300 hover:text-[var(--muted)]"
                  >
                    GitHub
                    <ArrowUpRight
                      size={15}
                      strokeWidth={1.7}
                      aria-hidden="true"
                      className="shrink-0 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
                    />
                  </a>
                </li>
                <li>
                  <a
                    href={contactConfig.socials.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex min-h-11 items-center gap-2 break-all text-base transition-colors duration-300 hover:text-[var(--muted)]"
                  >
                    LinkedIn
                    <ArrowUpRight
                      size={15}
                      strokeWidth={1.7}
                      aria-hidden="true"
                      className="shrink-0 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
                    />
                  </a>
                </li>
              </ul>
            </div>

            {contactConfig.email && (
              <div data-contact-info className="mt-10">
                <p className="eyebrow mb-4">EMAIL</p>
                <a
                  href={`mailto:${contactConfig.email}`}
                  className="group inline-flex min-h-11 items-center gap-2 break-all text-base transition-colors duration-300 hover:text-[var(--muted)]"
                >
                  {contactConfig.email}
                  <ArrowUpRight
                    size={15}
                    strokeWidth={1.7}
                    aria-hidden="true"
                    className="shrink-0 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
                  />
                </a>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="button button--outline mt-4 min-h-11 px-4"
                >
                  {copyState === 'copied' ? 'COPIED' : 'COPY EMAIL'}
                  {copyState === 'copied' ? (
                    <Check size={15} strokeWidth={1.7} aria-hidden="true" />
                  ) : (
                    <Copy size={15} strokeWidth={1.7} aria-hidden="true" />
                  )}
                </button>
                <p aria-live="polite" className="mt-2 text-xs text-[var(--muted)]">
                  {copyState === 'copied'
                    ? 'Email address copied to clipboard.'
                    : copyState === 'failed'
                      ? 'Could not copy the address. Select it manually.'
                      : ''}
                </p>
              </div>
            )}
          </div>

          <div className="lg:pt-2">
            <p className="eyebrow mb-8">START A CONVERSATION</p>
            <ContactForm />
          </div>
        </div>
      </div>
    </section>
  )
}
