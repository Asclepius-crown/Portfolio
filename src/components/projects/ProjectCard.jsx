import { ArrowUpRight, ChartNoAxesCombined } from 'lucide-react'
import ProjectLinks from './ProjectLinks'

const STACK_ICONS = {
  chart: ChartNoAxesCombined,
}

export default function ProjectCard({ project, index }) {
  const reversed = index % 2 === 1
  const { image } = project

  return (
    <article
      data-project-card
      className="group grid items-center gap-10 border-t border-[var(--line)] py-14 sm:py-20 lg:grid-cols-[minmax(0,1.12fr)_minmax(0,0.88fr)] lg:gap-16 lg:py-24 xl:gap-24"
    >
      <figure
        data-project-preview
        className={`project-frame relative m-0 min-w-0 overflow-hidden p-2 sm:p-3 ${
          reversed ? 'lg:order-2' : 'lg:order-1'
        }`}
      >
        <img
          src={image.src}
          alt={image.alt}
          width={image.width}
          height={image.height}
          loading="lazy"
          decoding="async"
          draggable={false}
          className="block h-auto w-full object-contain"
        />
      </figure>

      <div
        data-project-info
        className={`min-w-0 ${reversed ? 'lg:order-1' : 'lg:order-2'}`}
      >
        <div
          data-project-info-line
          className="flex items-start justify-between gap-5"
        >
          <p className="eyebrow flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
            <span className="font-medium text-[var(--project-accent)]">
              {project.number}
            </span>
            <span
              className="h-px w-5 shrink-0 bg-[var(--project-accent)]"
              aria-hidden="true"
            />
            <span className="min-w-0 break-words">{project.category}</span>
          </p>
          <ArrowUpRight
            size={16}
            strokeWidth={1.5}
            aria-hidden="true"
            className="mt-0.5 shrink-0 text-[var(--muted)] transition-transform duration-500 ease-out group-hover:-translate-y-1 group-hover:translate-x-1"
          />
        </div>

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
          <p className="eyebrow mb-3">KEY FEATURES</p>
          <ul className="grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
            {project.features.map((feature) => (
              <li
                key={feature}
                className="flex items-start gap-3 text-sm leading-relaxed text-[var(--text)] sm:text-[0.95rem]"
              >
                <span
                  className="mt-[0.55rem] h-1 w-1 shrink-0 rounded-full bg-[var(--project-accent)]"
                  aria-hidden="true"
                />
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        </div>

        <div data-project-info-line className="mt-7">
          <p className="eyebrow mb-3">STACK</p>
          <ul className="flex flex-wrap gap-x-5 gap-y-3">
            {project.stack.map((item) => {
              const Icon = STACK_ICONS[item.icon]

              return (
                <li
                  key={item.name}
                  className="stack-item flex items-center gap-2 text-sm text-[var(--muted)] transition-colors duration-300 hover:text-[var(--text)]"
                >
                  {item.logo ? (
                    <img
                      src={item.logo}
                      alt=""
                      width="16"
                      height="16"
                      loading="lazy"
                      decoding="async"
                      className="stack-logo"
                      data-logo={item.logoId}
                      aria-hidden="true"
                    />
                  ) : Icon ? (
                    <Icon
                      size={16}
                      strokeWidth={1.6}
                      aria-hidden="true"
                      className="shrink-0"
                    />
                  ) : null}
                  <span>{item.name}</span>
                </li>
              )
            })}
          </ul>
        </div>

        <div data-project-info-line className="mt-7">
          <p className="eyebrow mb-3">CONTRIBUTION</p>
          <p className="max-w-xl border-l border-[var(--project-accent)] pl-4 text-sm leading-relaxed text-[var(--muted)] sm:text-base">
            {project.contribution}
          </p>
        </div>

        <ProjectLinks links={project.links} />
      </div>
    </article>
  )
}
