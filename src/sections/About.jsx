import { useLayoutEffect, useMemo, useRef } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { gsap } from '../animations/gsapSetup'
import { revealOnScroll } from '../animations/sectionAnimations'
import AboutAvatar from '../components/about/AboutAvatar'

const INFO = [
  ['Name', 'Amit Raj'],
  ['Role', 'Creative Developer & Frontend Engineer'],
  ['Education', 'Computer Science Engineering'],
  ['Institution', 'Government Engineering College, Buxar'],
  ['Location', 'India'],
]

const PRINCIPLES = [
  {
    number: '01',
    title: 'DESIGN WITH PURPOSE',
    copy: 'Every interface should have a reason behind its design. Focus on usability, clarity and visual hierarchy.',
  },
  {
    number: '02',
    title: 'BUILD WITH PRECISION',
    copy: 'Write clean, maintainable and scalable code. Pay attention to architecture and performance.',
  },
  {
    number: '03',
    title: 'FOCUS ON EXPERIENCE',
    copy: 'Prioritize responsive design, accessibility, usability and smooth interactions.',
  },
]

export default function About() {
  const root = useRef(null)
  const reducedMotion = useMemo(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    [],
  )

  useLayoutEffect(() => {
    if (reducedMotion) return undefined

    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(root.current)
      const trigger = root.current

      revealOnScroll(q('[data-about-heading-line]'), trigger, {
        start: 'top 88%',
        stagger: 0.1,
        y: 40,
      })
      revealOnScroll(q('[data-about-lead-line]'), trigger, { stagger: 0.12 })
      revealOnScroll(q('[data-about-visual]'), trigger, { start: 'top 88%' })
      revealOnScroll(q('[data-about-info] > *'), trigger, { stagger: 0.07 })
      revealOnScroll(q('[data-about-principle]'), trigger, { stagger: 0.12 })
    }, root)

    return () => ctx.revert()
  }, [reducedMotion])

  return (
    <section
      id="about"
      ref={root}
      aria-labelledby="about-title"
      className="relative overflow-x-clip border-t border-[var(--line)] py-24 sm:py-32 lg:py-40"
    >
      <div className="shell">
        <div className="flex items-center gap-4">
          <span className="h-px w-8 bg-[var(--accent)]" />
          <p className="eyebrow">01 / ABOUT ME</p>
        </div>

        <h2
          id="about-title"
          className="mt-8 font-display text-[clamp(2.75rem,8vw,8rem)] font-semibold leading-[0.9] tracking-[-0.06em]"
        >
          <span className="block overflow-hidden pb-[0.06em]">
            <span data-about-heading-line className="block">
              A LITTLE
            </span>
          </span>
          <span className="block overflow-hidden pb-[0.06em] text-[var(--muted)]">
            <span data-about-heading-line className="block">
              ABOUT ME.
            </span>
          </span>
        </h2>

        <div className="mt-16 grid items-center gap-14 lg:mt-24 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,0.75fr)] lg:gap-20">
          <div className="min-w-0">
            <div className="max-w-2xl space-y-7 text-[clamp(1.15rem,2.1vw,1.9rem)] leading-[1.5] tracking-[-0.02em] sm:space-y-9">
              <p data-about-lead-line>
                I&apos;m Amit Raj, a Computer Science Engineering student and
                developer passionate about building meaningful digital
                experiences.
              </p>
              <p data-about-lead-line className="text-[var(--muted)]">
                I enjoy transforming ideas into functional, intuitive and
                visually engaging web applications.
              </p>
              <p data-about-lead-line>
                My primary focus is frontend development, React.js and full-stack
                web development.
              </p>
            </div>

            <a
              href="#skills"
              className="group mt-12 inline-flex min-h-11 items-center gap-3 border-b border-[var(--line)] pb-2 text-[0.7rem] uppercase tracking-[0.2em] text-[var(--muted)] transition-colors duration-300 hover:border-[var(--accent)] hover:text-[var(--text)]"
            >
              SEE THE TOOLS I USE
              <ArrowUpRight
                size={15}
                strokeWidth={1.6}
                aria-hidden="true"
                className="transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
              />
            </a>
          </div>

          <div
            data-about-visual
            aria-hidden="true"
            className="relative mx-auto aspect-square w-full max-w-[340px] overflow-hidden lg:max-w-none"
          >
            <div className="flex h-full w-full flex-col items-center">
              <div className="min-h-0 w-full flex-1 pb-1 pt-2">
                <AboutAvatar src="/amit-avatar.webp" fallbackSrc="/Amit Avater.png" />
              </div>
              <span className="shrink-0 pb-1 pt-2 text-[0.6rem] uppercase tracking-[0.35em] text-[var(--muted)]">
                JUST A LITTLE CURIOUS.
              </span>
            </div>
          </div>
        </div>

        <div className="mt-20 grid gap-12 border-t border-[var(--line)] pt-10 lg:mt-28 lg:grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] lg:gap-20">
          <dl data-about-info className="m-0">
            {INFO.map(([label, value]) => (
              <div
                key={label}
                className="flex flex-col gap-1 border-b border-[var(--line)] py-4 first:border-t sm:flex-row sm:items-baseline sm:justify-between sm:gap-6"
              >
                <dt className="eyebrow shrink-0 text-[0.6rem]">{label}</dt>
                <dd className="min-w-0 text-sm text-[var(--text)] sm:text-right sm:text-base">
                  {value}
                </dd>
              </div>
            ))}
          </dl>

          <div className="min-w-0">
            <p className="eyebrow mb-8">MY DEVELOPMENT APPROACH</p>
            <div className="divide-y divide-[var(--line)] border-y border-[var(--line)]">
              {PRINCIPLES.map(({ number, title, copy }) => (
                <article
                  key={number}
                  data-about-principle
                  className="group grid gap-3 py-7 sm:grid-cols-[3.5rem_minmax(0,1fr)] sm:gap-6"
                >
                  <span className="font-display text-xs tracking-[0.2em] text-[var(--muted)] transition-colors duration-300 group-hover:text-[var(--text)]">
                    {number}
                  </span>
                  <div className="transition-transform duration-500 ease-out group-hover:translate-x-1">
                    <h3 className="font-display text-xl font-medium tracking-[-0.02em] sm:text-2xl">
                      {title}
                    </h3>
                    <p className="mt-3 max-w-xl text-sm leading-relaxed text-[var(--muted)] sm:text-base">
                      {copy}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
