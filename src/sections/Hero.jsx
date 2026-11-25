import { lazy, Suspense, useLayoutEffect, useMemo, useRef } from 'react'
import { ArrowDown, ArrowUpRight } from 'lucide-react'
import { gsap } from '../animations/gsapSetup'
import SceneFallback from '../components/SceneFallback'
import {
  createHeroScroll,
  playHeroEntrance,
} from '../animations/heroAnimations'

const Scene3D = lazy(() => import('../components/Scene3D'))

export default function Hero() {
  const root = useRef(null)
  const reducedMotion = useMemo(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    [],
  )

  useLayoutEffect(() => {
    if (reducedMotion) return undefined

    const ctx = gsap.context(() => {
      playHeroEntrance(root.current)
      createHeroScroll(root.current)
    }, root)

    return () => ctx.revert()
  }, [reducedMotion])

  return (
    <section
      ref={root}
      id="top"
      className="relative flex min-h-svh flex-col overflow-x-clip pb-6 pt-24 sm:pt-32 lg:pb-10"
    >
      <div className="shell flex flex-1 flex-col">
        <div
          data-hero-eyebrow
          className="eyebrow flex min-w-0 items-center gap-3 sm:gap-4"
        >
          <span className="h-px w-8 shrink-0 bg-[var(--accent)]" />
          <span className="min-w-0">CREATIVE DEVELOPER / FRONTEND ENGINEER</span>
        </div>

        <div className="grid flex-1 items-center gap-7 py-6 sm:gap-10 sm:py-10 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] lg:gap-6 lg:py-6">
          <div className="min-w-0">
            <h1
              data-hero-title
              className="font-display text-[clamp(4.25rem,12vw,12rem)] font-semibold leading-[0.82] tracking-[-0.07em] max-[479px]:text-[clamp(3.5rem,17vw,4.25rem)]"
            >
              {['AMIT', 'RAJ.'].map((line) => (
                <span
                  key={line}
                  className="-mb-[0.06em] block overflow-hidden pb-[0.06em]"
                >
                  <span data-hero-title-line className="block">
                    {line === 'RAJ.' ? (
                      <>
                        RAJ<span className="text-[var(--muted)]">.</span>
                      </>
                    ) : (
                      line
                    )}
                  </span>
                </span>
              ))}
            </h1>

            <p
              data-hero-copy
              className="mt-6 w-full min-w-0 max-w-md break-words text-pretty text-[0.95rem] leading-[1.65] text-[var(--muted)] sm:mt-8 sm:text-lg sm:leading-relaxed lg:mt-10"
            >
              I build digital experiences that combine thoughtful design,
              modern technology and meaningful functionality.
            </p>

            <div data-hero-actions className="mt-6 flex flex-wrap gap-3 sm:mt-8">
              <a
                data-hero-cta
                href="#work"
                className="button button--solid min-h-12 max-w-full px-5 sm:px-6"
              >
                Explore My Work
                <ArrowUpRight size={16} strokeWidth={1.7} aria-hidden="true" />
              </a>
              <a
                data-hero-cta
                href="#contact"
                className="button button--outline min-h-12 max-w-full px-5 sm:px-6"
              >
                Let’s Talk
              </a>
            </div>
          </div>

          <div
            data-hero-scene
            aria-hidden="true"
            className="relative h-[220px] w-full min-w-0 sm:h-[360px] lg:h-[min(56vh,600px)]"
          >
            <Suspense fallback={<SceneFallback />}>
              <Scene3D reducedMotion={reducedMotion} />
            </Suspense>
          </div>
        </div>

        <div
          data-hero-footer
          className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-[var(--line)] pt-4 text-[0.65rem] uppercase tracking-[0.2em] text-[var(--muted)] sm:gap-x-10 sm:gap-y-4 sm:pt-5"
        >
          <span className="min-w-0">INDIA</span>
          <span className="flex min-w-0 items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)] motion-safe:animate-pulse" />
            AVAILABLE FOR FREELANCE.
          </span>
          <a
            href="#about"
            className="flex min-h-11 min-w-0 items-center gap-2 whitespace-nowrap transition-colors duration-300 hover:text-[var(--text)]"
          >
            SCROLL TO EXPLORE
            <ArrowDown size={13} strokeWidth={1.6} aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  )
}
