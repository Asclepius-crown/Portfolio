import { ArrowUpRight } from 'lucide-react'

export default function ProjectLinks({ links = [] }) {
  if (!links.length) return null

  return (
    <ul data-project-info-line className="mt-8 flex flex-wrap gap-3">
      {links.map(({ label, href }) => (
        <li key={label}>
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="group button button--outline min-h-11 px-5"
          >
            {label}
            <ArrowUpRight
              size={15}
              strokeWidth={1.7}
              aria-hidden="true"
              className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            />
          </a>
        </li>
      ))}
    </ul>
  )
}
