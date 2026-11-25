import { Activity, BookOpen, Leaf, Search, Sun, Trophy } from 'lucide-react'

function AnalyticsPreview() {
  const kpis = [
    ['Revenue', '₹42.8L'],
    ['Units', '1,284'],
    ['Dealers', '36'],
  ]
  const regions = [
    ['North', 82],
    ['West', 64],
    ['South', 48],
  ]

  return (
    <div className="flex h-full flex-col gap-3 p-4 sm:gap-4 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <span className="text-[0.55rem] uppercase tracking-[0.18em] text-[var(--muted)]">
          SALES OVERVIEW
        </span>
        <span className="flex items-center gap-1">
          <i className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
          <i className="h-1.5 w-1.5 rounded-full bg-[var(--muted)] opacity-50" />
          <i className="h-1.5 w-1.5 rounded-full bg-[var(--muted)] opacity-30" />
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2">
        {kpis.map(([label, value]) => (
          <div key={label} className="border border-[var(--line)] px-2 py-2">
            <p className="text-[0.5rem] uppercase tracking-[0.12em] text-[var(--muted)]">
              {label}
            </p>
            <p className="mt-1 font-display text-sm sm:text-base">{value}</p>
          </div>
        ))}
      </div>

      <div className="min-h-0 flex-1 border border-[var(--line)] px-3 py-2">
        <div className="flex items-center justify-between text-[0.5rem] uppercase tracking-[0.14em] text-[var(--muted)]">
          <span>SALES TREND</span>
          <span className="text-[var(--text)]">+18.4%</span>
        </div>
        <svg
          viewBox="0 0 320 80"
          preserveAspectRatio="none"
          className="mt-2 h-[72%] w-full"
          aria-hidden="true"
        >
          <path
            d="M0,58 L40,50 L80,54 L120,36 L160,42 L200,25 L240,31 L280,15 L320,21 L320,80 L0,80 Z"
            fill="var(--accent)"
            opacity="0.07"
          />
          <polyline
            points="0,58 40,50 80,54 120,36 160,42 200,25 240,31 280,15 320,21"
            fill="none"
            stroke="var(--accent)"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <p className="mb-2 text-[0.5rem] uppercase tracking-[0.14em] text-[var(--muted)]">
            REGIONAL
          </p>
          <div className="space-y-1.5">
            {regions.map(([label, value]) => (
              <div key={label} className="flex items-center gap-2">
                <span className="w-8 text-[0.5rem] text-[var(--muted)]">{label}</span>
                <span className="h-1 flex-1 bg-[var(--line)]">
                  <span
                    className="block h-full bg-[var(--accent)]"
                    style={{ width: `${value}%` }}
                  />
                </span>
              </div>
            ))}
          </div>
        </div>
        <div>
          <p className="mb-2 text-[0.5rem] uppercase tracking-[0.14em] text-[var(--muted)]">
            DEALERS
          </p>
          <div className="space-y-1.5">
            {['Metro Motors', 'Auto House', 'City Wheels'].map((name) => (
              <p key={name} className="truncate text-[0.55rem] text-[var(--text)]">
                {name}
              </p>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function TypingPreview() {
  const race = [
    ['YOU', 78],
    ['RACER_02', 64],
    ['RACER_03', 51],
  ]

  return (
    <div className="flex h-full flex-col gap-3 p-4 sm:gap-4 sm:p-6">
      <div className="flex items-center justify-between">
        <span className="text-[0.55rem] uppercase tracking-[0.18em] text-[var(--muted)]">
          RACE · LIVE
        </span>
        <span className="flex items-center gap-1.5 text-[0.55rem] uppercase tracking-[0.14em]">
          <i className="h-1.5 w-1.5 animate-pulse rounded-full bg-[var(--accent)]" />
          MATCH
        </span>
      </div>

      <div className="border border-[var(--line)] px-3 py-3 font-mono text-xs leading-relaxed sm:text-sm">
        <span className="text-[var(--text)]">the quick brown fox </span>
        <span className="text-[var(--accent)] underline decoration-[var(--line)] underline-offset-4">
          jumps
        </span>
        <span className="text-[var(--muted)]"> over the lazy dog</span>
      </div>

      <div className="grid grid-cols-2 gap-2">
        {[
          ['WPM', '78'],
          ['ACCURACY', '96%'],
        ].map(([label, value]) => (
          <div key={label} className="border border-[var(--line)] px-3 py-2">
            <p className="text-[0.5rem] uppercase tracking-[0.14em] text-[var(--muted)]">
              {label}
            </p>
            <p className="mt-1 font-display text-lg sm:text-xl">{value}</p>
          </div>
        ))}
      </div>

      <div className="min-h-0 flex-1 space-y-2 border border-[var(--line)] px-3 py-3">
        <p className="text-[0.5rem] uppercase tracking-[0.14em] text-[var(--muted)]">
          RACE PROGRESS
        </p>
        {race.map(([name, value], index) => (
          <div key={name} className="space-y-1">
            <div className="flex justify-between text-[0.5rem]">
              <span className={index === 0 ? 'text-[var(--text)]' : 'text-[var(--muted)]'}>
                {name}
              </span>
              <span className="text-[var(--muted)]">{value}%</span>
            </div>
            <span className="block h-1 w-full bg-[var(--line)]">
              <span
                className="block h-full bg-[var(--accent)]"
                style={{ width: `${value}%`, opacity: 1 - index * 0.25 }}
              />
            </span>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-2 border-t border-[var(--line)] pt-2 text-[0.5rem] uppercase tracking-[0.14em] text-[var(--muted)]">
        <Trophy size={12} strokeWidth={1.5} aria-hidden="true" />
        LEADERBOARD · TOP 10
      </div>
    </div>
  )
}

function AgriculturePreview() {
  return (
    <div className="flex h-full flex-col gap-3 p-4 sm:gap-4 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <span className="text-[0.55rem] uppercase tracking-[0.18em] text-[var(--muted)]">
          FIELD OVERVIEW
        </span>
        <span className="flex items-center gap-1 text-[0.5rem] uppercase tracking-[0.14em] text-[var(--muted)]">
          <Sun size={12} strokeWidth={1.5} aria-hidden="true" />
          28°C
        </span>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-2">
        <div className="border border-[var(--line)] px-3 py-3">
          <Leaf
            size={16}
            strokeWidth={1.4}
            className="text-[var(--accent)]"
            aria-hidden="true"
          />
          <p className="mt-2 text-[0.5rem] uppercase tracking-[0.12em] text-[var(--muted)]">
            CROP HEALTH
          </p>
          <p className="font-display text-xl sm:text-2xl">92%</p>
        </div>
        <div className="border border-[var(--line)] px-3 py-3">
          <p className="text-[0.5rem] uppercase tracking-[0.12em] text-[var(--muted)]">
            DISEASE SCAN
          </p>
          <div className="mt-3 flex h-8 items-center justify-center border border-dashed border-[var(--line)]">
            <Activity size={16} strokeWidth={1.4} aria-hidden="true" />
          </div>
          <p className="mt-2 text-[0.5rem] text-[var(--muted)]">LEAF ANALYSIS</p>
        </div>
      </div>

      <div className="min-h-0 flex-1 border border-[var(--line)] px-3 py-2">
        <p className="text-[0.5rem] uppercase tracking-[0.14em] text-[var(--muted)]">
          MARKETPLACE
        </p>
        <div className="mt-2 space-y-2">
          {[
            ['Wheat · Grain', '₹2,150 / quintal'],
            ['Tomato · Vegetable', '₹28 / kg'],
          ].map(([name, price]) => (
            <div
              key={name}
              className="flex items-center justify-between gap-2 border-b border-[var(--line)] pb-2 text-[0.55rem] last:border-0"
            >
              <span className="truncate text-[var(--text)]">{name}</span>
              <span className="shrink-0 text-[var(--muted)]">{price}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-between text-[0.5rem] uppercase tracking-[0.14em] text-[var(--muted)]">
        <span>WEATHER · CLEAR</span>
        <span>MARKET · LIVE</span>
      </div>
    </div>
  )
}

function LibraryPreview() {
  const books = [
    ['The Pragmatic Programmer', 'Hunt · Thomas', 'AVAILABLE'],
    ['Design Patterns', 'Gamma · Helm', 'ISSUED'],
    ['Clean Architecture', 'Martin, R.', 'AVAILABLE'],
  ]

  return (
    <div className="flex h-full flex-col gap-3 p-4 sm:gap-4 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <span className="text-[0.55rem] uppercase tracking-[0.18em] text-[var(--muted)]">
          LIBRARY / CATALOGUE
        </span>
        <BookOpen size={14} strokeWidth={1.4} aria-hidden="true" />
      </div>

      <div className="flex items-center gap-2 border border-[var(--line)] px-3 py-2">
        <Search size={12} strokeWidth={1.5} className="text-[var(--muted)]" aria-hidden="true" />
        <span className="text-[0.55rem] text-[var(--muted)]">Search books, authors…</span>
      </div>

      <div className="grid grid-cols-3 gap-2 text-center">
        {[
          ['BOOKS', '1,240'],
          ['ISSUED', '86'],
          ['AVAILABLE', '1,154'],
        ].map(([label, value]) => (
          <div key={label} className="border border-[var(--line)] py-2">
            <p className="text-[0.5rem] uppercase tracking-[0.12em] text-[var(--muted)]">
              {label}
            </p>
            <p className="mt-1 font-display text-sm sm:text-base">{value}</p>
          </div>
        ))}
      </div>

      <div className="min-h-0 flex-1 border border-[var(--line)] px-3 py-2">
        <p className="mb-2 text-[0.5rem] uppercase tracking-[0.14em] text-[var(--muted)]">
          BOOK LISTINGS
        </p>
        <div className="space-y-2">
          {books.map(([title, author, status]) => (
            <div
              key={title}
              className="flex items-center justify-between gap-2 border-b border-[var(--line)] pb-2 last:border-0"
            >
              <div className="min-w-0">
                <p className="truncate text-[0.55rem] text-[var(--text)]">{title}</p>
                <p className="truncate text-[0.5rem] text-[var(--muted)]">{author}</p>
              </div>
              <span className="shrink-0 text-[0.5rem] uppercase tracking-[0.1em] text-[var(--muted)]">
                {status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

const PREVIEWS = {
  analytics: AnalyticsPreview,
  typing: TypingPreview,
  agriculture: AgriculturePreview,
  library: LibraryPreview,
}

export default function ProjectPreview({ project }) {
  const Preview = PREVIEWS[project.preview]

  return (
    <div className="h-full w-full overflow-hidden bg-[var(--bg)]">
      <div className="project-inner h-full w-full transition-transform duration-700 ease-out group-hover:scale-[1.025]">
        <Preview />
      </div>
    </div>
  )
}
