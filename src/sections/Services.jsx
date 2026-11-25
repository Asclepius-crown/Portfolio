import { useLayoutEffect, useMemo, useRef } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { gsap } from '../animations/gsapSetup'
import { revealOnScroll } from '../animations/sectionAnimations'

const SERVICES = [
  {
    number: '01',
    title: 'FRONTEND DEVELOPMENT',
    description:
      'Building modern, responsive and interactive user interfaces using React and modern frontend technologies.',
  },
  {
    number: '02',
    title: 'WEBSITE DEVELOPMENT',
    description:
      'Creating professional websites for individuals, startups and businesses with a focus on usability and performance.',
  },
  {
    number: '03',
    title: 'FULL-STACK DEVELOPMENT',
    description:
      'Developing complete web applications with React, Node.js, Express and MongoDB.',
  },
  {
    number: '04',
    title: 'UI IMPLEMENTATION',
    description:
      'Transforming design concepts into polished, accessible and responsive web interfaces.',
  },
]

export default function Services() {
  const root = useRef(null)
  const reducedMotion = useMemo(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    [],
  )

  useLayoutEffect(() => {
    if (reducedMotion) return undefined

    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(root.current)

      revealOnScroll(q('[data-service-heading-line]'), root.current, {
        start: 'top 88%',
        stagger: 0.1,
        y: 36,
      })
      revealOnScroll(q('[data-service-subtitle]'), root.current)
      revealOnScroll(q('[data-service-row]'), root.current, {
        stagger: 0.1,
        y: 20,
      })
    }, root)

    return () => ctx.revert()
  }, [reducedMotion])

  return (
    <section
      id="services"
      ref={root}
      aria-labelledby="services-title"
      className="relative overflow-x-clip border-t border-[var(--line)] py-24 sm:py-32 lg:py-40"
    >
      <div className="shell">
        <div className="flex items-center gap-4">
          <span className="h-px w-8 bg-[var(--accent)]" />
          <p className="eyebrow">04 / SERVICES</p>
        </div>

        <h2
          id="services-title"
          className="mt-8 font-display text-[clamp(2.75rem,8vw,8rem)] font-semibold leading-[0.9] tracking-[-0.06em]"
        >
          <span className="block overflow-hidden pb-[0.06em]">
            <span data-service-heading-line className="block">
              WHAT I CAN
            </span>
          </span>
          <span className="block overflow-hidden pb-[0.06em] text-[var(--muted)]">
            <span data-service-heading-line className="block">
              DO FOR YOU.
            </span>
          </span>
        </h2>

        <p
          data-service-subtitle
          className="mt-8 max-w-xl text-base leading-relaxed text-[var(--muted)] sm:text-lg"
        >
          From thoughtful interfaces to complete web applications, I help turn ideas into digital experiences.
        </p>

        <ul className="mt-16 border-b border-[var(--line)] lg:mt-24">
          {SERVICES.map(({ number, title, description }) => (
            <li
              key={number}
              data-service-row
              className="group border-t border-[var(--line)]"
            >
              <div className="grid grid-cols-1 gap-x-4 gap-y-3 py-8 transition-colors duration-500 group-hover:bg-[var(--panel)] sm:py-10 lg:grid-cols-[5rem_minmax(0,1fr)_minmax(0,0.95fr)] lg:items-center lg:gap-8 lg:px-4">
                <span className="eyebrow col-start-1 row-start-1 opacity-60 transition-opacity duration-500 group-hover:opacity-100">
                  {number}
                </span>
                <h3 className="col-start-1 row-start-2 min-w-0 font-display text-[clamp(1.75rem,3.6vw,3.25rem)] font-semibold leading-[1.05] tracking-[-0.04em] transition-transform duration-500 group-hover:translate-x-2 lg:col-start-2 lg:row-start-1">
                  {title}
                </h3>
                <p className="col-start-1 row-start-3 max-w-xl text-sm leading-relaxed text-[var(--muted)] sm:text-base lg:col-start-3 lg:row-start-1">
                  {description}
                </p>
              </div>
            </li>
          ))}
        </ul>

        <a
          href="#playground"
          className="button button--outline mt-10 min-h-11 px-5"
        >
          SEE THE PLAYGROUND
          <ArrowUpRight size={15} strokeWidth={1.7} aria-hidden="true" />
        </a>
      </div>
    </section>
  )
}
