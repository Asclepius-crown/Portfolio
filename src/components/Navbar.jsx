import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, Menu, Moon, Sun, X } from 'lucide-react'

const LINKS = [
  { label: 'About', href: '#about' },
  { label: 'Work', href: '#work' },
  { label: 'Services', href: '#services' },
  { label: 'Playground', href: '#playground' },
  { label: 'Contact', href: '#contact' },
]

const EASE = [0.16, 1, 0.3, 1]

export default function Navbar({ theme, onToggleTheme }) {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef(null)
  const toggleRef = useRef(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!menuOpen) return undefined

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    menuRef.current?.querySelector('a')?.focus()

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false)
        toggleRef.current?.focus()
        return
      }
      if (event.key !== 'Tab') return

      const focusable = [
        toggleRef.current,
        ...menuRef.current.querySelectorAll('a'),
      ].filter(Boolean)
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    window.addEventListener('keydown', onKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [menuOpen])

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1024px)')
    const closeOnDesktop = (event) => {
      if (event.matches) setMenuOpen(false)
    }
    desktop.addEventListener('change', closeOnDesktop)
    return () => desktop.removeEventListener('change', closeOnDesktop)
  }, [])

  const nextTheme = theme === 'dark' ? 'light' : 'dark'

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color] duration-500 ${
          scrolled || menuOpen ? 'nav-scrolled' : ''
        }`}
      >
        <nav
          className="shell flex h-[72px] items-center justify-between lg:h-[88px]"
          aria-label="Main navigation"
        >
          <a
            href="#top"
            className="flex min-h-11 items-center font-display text-[1.4rem] font-semibold tracking-[-0.05em] transition-opacity duration-300 hover:opacity-70"
            aria-label="Amit Raj — home"
            onClick={() => setMenuOpen(false)}
          >
            AR<span className="text-[var(--muted)]">.</span>
          </a>

          <div className="hidden items-center gap-9 lg:flex">
            {LINKS.map(({ label, href }) => (
              <a
                key={href}
                href={href}
                className="nav-link inline-flex min-h-11 items-center text-sm text-[var(--muted)] transition-colors duration-300 hover:text-[var(--text)]"
              >
                {label}
              </a>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <motion.button
              type="button"
              onClick={onToggleTheme}
              aria-label={`Switch to ${nextTheme} theme`}
              title={`Switch to ${nextTheme} theme`}
              whileTap={{ scale: 0.92 }}
              className="grid h-11 w-11 place-items-center rounded-full border border-[var(--line)] bg-[var(--panel)] text-[var(--text)] transition-colors duration-300 hover:border-[var(--accent)] lg:h-10 lg:w-10"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={theme}
                  initial={{ opacity: 0, rotate: -60 }}
                  animate={{ opacity: 1, rotate: 0 }}
                  exit={{ opacity: 0, rotate: 60 }}
                  transition={{ duration: 0.28, ease: EASE }}
                >
                  {theme === 'dark' ? (
                    <Sun size={16} strokeWidth={1.6} aria-hidden="true" />
                  ) : (
                    <Moon size={16} strokeWidth={1.6} aria-hidden="true" />
                  )}
                </motion.span>
              </AnimatePresence>
            </motion.button>

            <a
              href="#contact"
              className="button button--solid hidden min-h-11 px-5 md:inline-flex lg:min-h-10"
            >
              Let’s Talk
              <ArrowUpRight size={15} strokeWidth={1.7} aria-hidden="true" />
            </a>

            <button
              ref={toggleRef}
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              className="grid h-11 w-11 place-items-center text-[var(--text)] transition-opacity duration-300 hover:opacity-70 lg:hidden lg:h-10 lg:w-10"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={menuOpen ? 'close' : 'open'}
                  initial={{ opacity: 0, rotate: -45 }}
                  animate={{ opacity: 1, rotate: 0 }}
                  exit={{ opacity: 0, rotate: 45 }}
                  transition={{ duration: 0.25, ease: EASE }}
                >
                  {menuOpen ? (
                    <X size={22} strokeWidth={1.5} aria-hidden="true" />
                  ) : (
                    <Menu size={22} strokeWidth={1.5} aria-hidden="true" />
                  )}
                </motion.span>
              </AnimatePresence>
            </button>
          </div>
        </nav>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            ref={menuRef}
            id="mobile-menu"
            className="edge-padding fixed inset-0 z-40 flex flex-col justify-center bg-[var(--bg)] [overscroll-behavior:contain] pt-20 lg:hidden"
            initial={{ y: '-100%' }}
            animate={{ y: 0 }}
            exit={{ y: '-100%' }}
            transition={{ duration: 0.65, ease: EASE }}
          >
            <nav
              className="mx-auto flex w-full max-w-[1600px] flex-col"
              aria-label="Mobile navigation"
            >
              {LINKS.map(({ label, href }, index) => (
                <motion.a
                  key={href}
                  href={href}
                  onClick={() => setMenuOpen(false)}
                  className="flex items-baseline gap-4 border-b border-[var(--line)] py-4 font-display text-[clamp(2.25rem,10vw,3.5rem)] leading-none tracking-[-0.04em] transition-colors duration-300 hover:text-[var(--muted)]"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    delay: 0.2 + index * 0.06,
                    duration: 0.6,
                    ease: EASE,
                  }}
                >
                  <span className="text-[0.65rem] tracking-[0.2em] text-[var(--muted)]">
                    0{index + 1}
                  </span>
                  {label}
                </motion.a>
              ))}

              <motion.a
                href="#contact"
                onClick={() => setMenuOpen(false)}
                className="button button--solid mt-10 min-h-14 w-full"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.44, duration: 0.6, ease: EASE }}
              >
                Let’s Talk
                <ArrowUpRight size={17} strokeWidth={1.7} aria-hidden="true" />
              </motion.a>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}
