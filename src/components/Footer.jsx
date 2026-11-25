import { useLayoutEffect, useMemo, useRef } from 'react'
import { ArrowUp, ArrowUpRight } from 'lucide-react'
import { gsap } from '../animations/gsapSetup'
import { revealOnScroll } from '../animations/sectionAnimations'
import { contactConfig } from '../config/contact'

const NAVIGATION = [
  { label: 'About', href: '#about' },
  { label: 'Work', href: '#work' },
  { label: 'Services', href: '#services' },
  { label: 'Playground', href: '#playground' },
  { label: 'Contact', href: '#contact' },
]

const SOCIALS = [
  { label: 'GitHub', href: contactConfig.socials.github },
  { label: 'LinkedIn', href: contactConfig.socials.linkedin },
]

export default function Footer() {
  const root = useRef(null)
  const reducedMotion = useMemo(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    [],
  )

  useLayoutEffect(() => {
    if (reducedMotion) return undefined

    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(root.current)
      revealOnScroll(q('[data-footer-line]'), root.current, {
        start: 'top 88%',
        stagger: 0.1,
        y: 40,
      })
      revealOnScroll(q('[data-footer-item]'), root.current, {
        stagger: 0.07,
        y: 20,
      })
    }, root)

    return () => ctx.revert()
  }, [reducedMotion])

  return (
    <footer
      ref={root}
      className="overflow-x-clip border-t border-[var(--line)] pb-10 pt-24 sm:pt-32"
    >
      <div className="shell">
        <p className="eyebrow">LET'S CONNECT</p>

        <h2 className="mt-8 font-display text-[clamp(2.75rem,8vw,8rem)] font-semibold leading-[0.9] tracking-[-0.06em]">
          {[
            "LET'S CREATE",
            'SOMETHING',
            'MEANINGFUL.',
          ].map((line, index) => (
            <span
              key={line}
              className={`block overflow-hidden pb-[0.06em] ${
                index === 2 ? 'text-[var(--muted)]' : ''
              }`}
            >
              <span data-footer-line className="block">
                {line}
              </span>
            </span>
          ))}
        </h2>

        <div className="mt-16 grid gap-12 border-t border-[var(--line)] pt-10 sm:grid-cols-2 lg:mt-24 lg:grid-cols-4 lg:gap-10">
          <div data-footer-item>
            <p className="font-display text-4xl font-semibold tracking-[-0.06em]">
              AR<span className="text-[var(--muted)]">.</span>
            </p>
            <p className="eyebrow mt-4 leading-relaxed">
              CREATIVE DEVELOPER / FRONTEND ENGINEER
            </p>
          </div>

          <nav data-footer-item aria-label="Footer navigation">
            <p className="eyebrow mb-5">NAVIGATE</p>
            <ul className="space-y-3">
              {NAVIGATION.map(({ label, href }) => (
                <li key={href}>
                  <a
                    href={href}
                    className="inline-flex min-h-11 items-center text-sm text-[var(--muted)] transition-colors duration-300 hover:text-[var(--text)]"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div data-footer-item>
            <p className="eyebrow mb-5">CONNECT</p>
            <ul className="space-y-3">
              {SOCIALS.map(({ label, href }) => (
                <li key={label}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group inline-flex min-h-11 items-center gap-1.5 text-sm text-[var(--muted)] transition-colors duration-300 hover:text-[var(--text)]"
                  >
                    {label}
                    <ArrowUpRight
                      size={13}
                      strokeWidth={1.7}
                      aria-hidden="true"
                      className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div data-footer-item>
            <p className="eyebrow mb-5">STATUS</p>
            <p className="text-sm text-[var(--muted)]">India</p>
            <p className="mt-2 text-sm text-[var(--muted)]">
              {contactConfig.availability}
            </p>
            <a
              href="#top"
              className="button button--outline group mt-6 min-h-11 px-4"
            >
              BACK TO TOP
              <ArrowUp
                size={15}
                strokeWidth={1.7}
                aria-hidden="true"
                className="transition-transform duration-300 group-hover:-translate-y-1"
              />
            </a>
          </div>
        </div>

        <div className="mt-14 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--line)] pt-6 text-xs text-[var(--muted)]">
          <p>© {new Date().getFullYear()} Amit Raj. All rights reserved.</p>
          <p>INDIA</p>
        </div>
      </div>
    </footer>
  )
}
