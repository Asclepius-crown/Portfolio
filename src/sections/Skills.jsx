import { useLayoutEffect, useMemo, useRef } from 'react'
import { Braces, Code2, Database, GitBranch, Server, Sparkles } from 'lucide-react'
import { gsap } from '../animations/gsapSetup'
import { revealOnScroll } from '../animations/sectionAnimations'

const CATEGORIES = [
  {
    label: 'FRONTEND',
    icon: Code2,
    items: [
      { name: 'HTML5', slug: 'html5' },
      { name: 'CSS3', slug: 'css3' },
      { name: 'JavaScript', slug: 'javascript' },
      { name: 'React.js', slug: 'react' },
      { name: 'Tailwind CSS', slug: 'tailwindcss' },
    ],
  },
  {
    label: 'BACKEND',
    icon: Server,
    items: [
      { name: 'Node.js', slug: 'nodedotjs' },
      { name: 'Express.js', slug: 'express' },
    ],
  },
  {
    label: 'DATABASE',
    icon: Database,
    items: [{ name: 'MongoDB', slug: 'mongodb' }],
  },
  {
    label: 'PROGRAMMING',
    icon: Braces,
    items: [
      { name: 'C', slug: 'c' },
      { name: 'C++', slug: 'cplusplus' },
    ],
  },
  {
    label: 'DEVELOPMENT TOOLS',
    icon: GitBranch,
    items: [
      { name: 'Git', slug: 'git' },
      { name: 'GitHub', slug: 'github' },
      { name: 'Visual Studio Code', slug: 'visualstudiocode' },
    ],
  },
  {
    label: 'CREATIVE DEVELOPMENT',
    icon: Sparkles,
    items: [
      { name: 'GSAP', slug: 'gsap' },
      { name: 'Framer Motion', slug: 'framer' },
      { name: 'Three.js', slug: 'threedotjs' },
    ],
    note: 'Added while building this portfolio.',
  },
]

export default function Skills() {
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

      revealOnScroll(q('[data-skills-heading-line]'), trigger, {
        start: 'top 88%',
        stagger: 0.1,
        y: 40,
      })
      revealOnScroll(q('[data-skills-subtitle]'), trigger)
      revealOnScroll(q('[data-skills-row]'), trigger, { stagger: 0.09 })
    }, root)

    return () => ctx.revert()
  }, [reducedMotion])

  return (
    <section
      id="skills"
      ref={root}
      aria-labelledby="skills-title"
      className="relative overflow-x-clip border-t border-[var(--line)] py-24 sm:py-32 lg:py-40"
    >
      <div className="shell">
        <div className="flex items-center gap-4">
          <span className="h-px w-8 bg-[var(--accent)]" />
          <p className="eyebrow">02 / TECHNICAL SKILLS</p>
        </div>

        <h2
          id="skills-title"
          className="mt-8 font-display text-[clamp(2.75rem,8vw,8rem)] font-semibold leading-[0.9] tracking-[-0.06em]"
        >
          <span className="block overflow-hidden pb-[0.06em]">
            <span data-skills-heading-line className="block">
              THE TOOLS
            </span>
          </span>
          <span className="block overflow-hidden pb-[0.06em] text-[var(--muted)]">
            <span data-skills-heading-line className="block">
              BEHIND THE WORK.
            </span>
          </span>
        </h2>

        <p
          data-skills-subtitle
          className="mt-8 max-w-xl text-base leading-relaxed text-[var(--muted)] sm:text-lg"
        >
          Technologies and tools I use to turn ideas into functional digital
          experiences.
        </p>

        <div className="mt-16 border-t border-[var(--line)] lg:mt-24">
          {CATEGORIES.map(({ label, icon: Icon, items, note }) => (
            <div
              key={label}
              data-skills-row
              className="group grid gap-4 border-b border-[var(--line)] py-7 sm:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] sm:gap-8 lg:py-9"
            >
              <div className="flex min-w-0 items-center gap-3">
                <Icon
                  size={16}
                  strokeWidth={1.5}
                  aria-hidden="true"
                  className="shrink-0 text-[var(--muted)] transition-colors duration-300 group-hover:text-[var(--text)]"
                />
                <h3 className="min-w-0 font-display text-sm font-medium uppercase tracking-[0.16em] sm:text-base">
                  {label}
                </h3>
              </div>

              <div className="min-w-0">
                <ul className="skill-tiles">
                  {items.map(({ name, slug }) => (
                    <li key={name} className="skill-tile">
                      <img
                        src={`/icons/${slug}.svg`}
                        alt=""
                        title={name}
                        aria-hidden="true"
                        loading="lazy"
                        width="38"
                        height="38"
                        data-logo={slug}
                        className="skill-logo"
                      />
                      <span className="skill-name">{name}</span>
                    </li>
                  ))}
                </ul>
                {note && (
                  <p className="mt-4 text-xs italic text-[var(--muted)]">{note}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
