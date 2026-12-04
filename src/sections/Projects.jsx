import { useLayoutEffect, useMemo, useRef } from 'react'
import { gsap } from '../animations/gsapSetup'
import { revealOnScroll } from '../animations/sectionAnimations'
import ProjectCard from '../components/projects/ProjectCard'
import { projects } from '../data/projects'

export default function Projects() {
  const root = useRef(null)
  const reducedMotion = useMemo(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    [],
  )

  useLayoutEffect(() => {
    if (reducedMotion) return undefined

    const ctx = gsap.context(() => {
      const q = gsap.utils.selector(root.current)

      revealOnScroll(q('[data-project-heading-line]'), root.current, {
        start: 'top 88%',
        stagger: 0.1,
        y: 40,
      })
      revealOnScroll(q('[data-project-subtitle]'), root.current)

      q('[data-project-card]').forEach((card) => {
        const cardQuery = gsap.utils.selector(card)
        revealOnScroll(cardQuery('[data-project-preview]'), card, {
          start: 'top 85%',
          y: 40,
        })
        revealOnScroll(cardQuery('[data-project-info-line]'), card, {
          start: 'top 82%',
          stagger: 0.09,
        })
      })
    }, root)

    return () => ctx.revert()
  }, [reducedMotion])

  return (
    <section
      id="work"
      ref={root}
      aria-labelledby="work-title"
      className="relative overflow-x-clip border-t border-[var(--line)] py-24 sm:py-32 lg:py-40"
    >
      <div className="shell">
        <div className="flex items-center gap-4">
          <span className="h-px w-8 bg-[var(--project-accent)]" />
          <p className="eyebrow">03 / SELECTED PROJECTS</p>
        </div>

        <h2
          id="work-title"
          className="mt-8 font-display text-[clamp(2.75rem,8vw,8rem)] font-semibold leading-[0.9] tracking-[-0.06em]"
        >
          <span className="block overflow-hidden pb-[0.06em]">
            <span data-project-heading-line className="block">
              SELECTED
            </span>
          </span>
          <span className="block overflow-hidden pb-[0.06em] text-[var(--muted)]">
            <span data-project-heading-line className="block">
              WORK.
            </span>
          </span>
        </h2>

        <p
          data-project-subtitle
          className="mt-8 max-w-xl text-base leading-relaxed text-[var(--muted)] sm:text-lg"
        >
          A selection of projects where ideas meet design, engineering and
          problem-solving.
        </p>

        <div className="mt-16 border-b border-[var(--line)] lg:mt-24">
          {projects.map((project, index) => (
            <ProjectCard
              key={project.number}
              project={project}
              index={index}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
