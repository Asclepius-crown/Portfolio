import { ArrowUpRight } from 'lucide-react'
import ProjectLinks from './ProjectLinks'
import ProjectPreview from './ProjectPreview'

function handlePointerMove(event) {
  if (event.pointerType !== 'mouse') return
  const bounds = event.currentTarget.getBoundingClientRect()
  event.currentTarget.style.setProperty(
    '--px',
    `${((event.clientX - bounds.left) / bounds.width) * 100}%`,
  )
  event.currentTarget.style.setProperty(
    '--py',
    `${((event.clientY - bounds.top) / bounds.height) * 100}%`,
  )
}

function handlePointerLeave(event) {
  event.currentTarget.style.removeProperty('--px')
  event.currentTarget.style.removeProperty('--py')
}

export default function ProjectCard({ project, index }) {
  const reversed = index % 2 === 1

  return (
    <article
      data-project-card
      className="group grid items-center gap-8 border-t border-[var(--line)] py-14 sm:py-20 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-16 xl:gap-24"
    >
      <figure
        data-project-preview
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className={`project-surface relative m-0 min-w-0 overflow-hidden border border-[var(--line)] bg-[var(--panel)] ${
          reversed ? 'lg:order-2' : 'lg:order-1'
        }`}
      >
        <div className="relative aspect-[4/3] w-full overflow-hidden sm:aspect-[16/10]">
          <ProjectPreview project={project} />
        </div>
        <figcaption className="border-t border-[var(--line)] px-4 py-3 text-[0.55rem] uppercase tracking-[0.18em] text-[var(--muted)]">
          Interface preview · illustrative
        </figcaption>
      </figure>

      <div
        data-project-info
        className={`min-w-0 ${reversed ? 'lg:order-1' : 'lg:order-2'}`}
      >
        <p
          data-project-info-line
          className="eyebrow flex items-center gap-3 break-words"
        >
          <span className="min-w-0">
            {project.number} / {project.category}
          </span>
          <ArrowUpRight
            size={14}
            strokeWidth={1.5}
            aria-hidden="true"
            className="shrink-0 transition-transform duration-500 group-hover:translate-x-1 group-hover:-translate-y-1"
          />
        </p>

        <h3
          data-project-info-line
          className="mt-5 font-display text-[clamp(2.5rem,5vw,5rem)] font-semibold leading-[0.95] tracking-[-0.05em]"
        >
          {project.name}
        </h3>

        <p
          data-project-info-line
          className="mt-6 max-w-xl break-words text-base leading-relaxed text-[var(--muted)] sm:text-lg"
        >
          {project.description}
        </p>

        <div data-project-info-line className="mt-8">
          <p className="eyebrow mb-3">FOCUS</p>
          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            {project.focus.map((item) => (
              <li
                key={item}
                className="text-sm text-[var(--text)] sm:text-base"
              >
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div data-project-info-line className="mt-7">
          <p className="eyebrow mb-3">STACK</p>
          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            {project.stack.map((item) => (
              <li key={item} className="text-sm text-[var(--muted)] sm:text-base">
                {item}
              </li>
            ))}
          </ul>
        </div>

        <ProjectLinks links={project.links} />
      </div>
    </article>
  )
}
