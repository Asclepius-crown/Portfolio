import { lazy, Suspense, useLayoutEffect, useMemo, useRef } from 'react'
import { gsap } from '../animations/gsapSetup'
import { revealOnScroll } from '../animations/sectionAnimations'
import SceneFallback from '../components/SceneFallback'
import InteractiveType from '../components/playground/InteractiveType'
import MagneticLinks from '../components/playground/MagneticLinks'

const PlaygroundScene = lazy(() => import('../components/playground/PlaygroundScene'))

const EXPERIMENTS = [
  {
    number: '01',
    name: 'INTERACTIVE TYPOGRAPHY',
    explanation:
      'Large letterforms drift with the cursor and settle back with a soft, weighted ease.',
  },
  {
    number: '02',
    name: 'MAGNETIC INTERACTION',
    explanation:
      'Links lean toward the pointer, then return naturally to their resting position.',
  },
  {
    number: '03',
    name: 'INTERACTIVE 3D OBJECT',
    explanation:
      'A floating metallic form with a rotating wireframe shell and pointer-driven tilt.',
  },
]

function LazyScene({ reducedMotion }) {
  return (
    <Suspense fallback={<SceneFallback />}>
      <PlaygroundScene reducedMotion={reducedMotion} />
    </Suspense>
  )
}

export default function Playground() {
  const root = useRef(null)
  const reducedMotion = useMemo(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    [],
  )

  useLayoutEffect(() => {
    if (reducedMotion) return undefined

    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(root.current)

      revealOnScroll(q('[data-playground-heading-line]'), root.current, {
        start: 'top 88%',
        stagger: 0.1,
        y: 36,
      })
      revealOnScroll(q('[data-playground-subtitle]'), root.current)
      revealOnScroll(q('[data-playground-item]'), root.current, {
        stagger: 0.12,
        y: 28,
      })
    }, root)

    return () => ctx.revert()
  }, [reducedMotion])

  const renderVisual = (index) => {
    if (index === 0) return <InteractiveType />
    if (index === 1) return <MagneticLinks />
    return <LazyScene reducedMotion={reducedMotion} />
  }

  return (
    <section
      id="playground"
      ref={root}
      aria-labelledby="playground-title"
      className="relative overflow-x-clip border-t border-[var(--line)] py-24 sm:py-32 lg:py-40"
    >
      <div className="shell">
        <div className="flex items-center gap-4">
          <span className="h-px w-8 bg-[var(--accent)]" />
          <p className="eyebrow">05 / CREATIVE PLAYGROUND</p>
        </div>

        <h2
          id="playground-title"
          className="mt-8 font-display text-[clamp(2.75rem,8vw,8rem)] font-semibold leading-[0.9] tracking-[-0.06em]"
        >
          {['EXPERIMENT.', 'EXPLORE.', 'CREATE.'].map((line, index) => (
            <span
              key={line}
              className={`block overflow-hidden pb-[0.06em] ${
                index === 2 ? 'text-[var(--muted)]' : ''
              }`}
            >
              <span data-playground-heading-line className="block">
                {line}
              </span>
            </span>
          ))}
        </h2>

        <p
          data-playground-subtitle
          className="mt-8 max-w-xl text-base leading-relaxed text-[var(--muted)] sm:text-lg"
        >
          A small collection of interactive experiments exploring motion, typography and creative development.
        </p>

        <div className="mt-16 border-b border-[var(--line)] lg:mt-24">
          {EXPERIMENTS.map(({ number, name, explanation }, index) => (
            <article
              key={number}
              data-playground-item
              className="grid gap-7 border-t border-[var(--line)] py-12 sm:py-16 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-center lg:gap-16"
            >
              <div className={index % 2 === 1 ? 'lg:order-2' : ''}>
                <p className="eyebrow">{number} / EXPERIMENT</p>
                <h3 className="mt-5 font-display text-[clamp(1.75rem,3.4vw,3rem)] font-semibold leading-[1.05] tracking-[-0.04em]">
                  {name}
                </h3>
                <p className="mt-5 max-w-md text-sm leading-relaxed text-[var(--muted)] sm:text-base">
                  {explanation}
                </p>
              </div>

              <div className={index % 2 === 1 ? 'lg:order-1' : ''}>
                <div className="relative h-[240px] w-full overflow-hidden border border-[var(--line)] bg-[var(--panel)] sm:h-[300px] lg:h-[360px]">
                  {renderVisual(index)}
                </div>
                <p className="mt-3 text-[0.55rem] uppercase tracking-[0.18em] text-[var(--muted)]">
                  INTERACTIVE EXPERIMENT
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
