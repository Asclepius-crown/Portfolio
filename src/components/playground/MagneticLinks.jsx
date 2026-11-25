import { useLayoutEffect, useRef } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { gsap } from '../../animations/gsapSetup'

const LINKS = [
  { label: 'VIEW WORK', href: '#work' },
  { label: 'MY SERVICES', href: '#services' },
]

export default function MagneticLinks() {
  const root = useRef(null)

  useLayoutEffect(() => {
    if (!window.matchMedia('(hover: hover)').matches) return undefined
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return undefined
    }

    let detach = () => {}
    const ctx = gsap.context(() => {
      const items = Array.from(root.current.querySelectorAll('[data-magnetic]'))
      const handlers = items.map((item) => {
        const x = gsap.quickTo(item, 'x', { duration: 0.5, ease: 'power3.out' })
        const y = gsap.quickTo(item, 'y', { duration: 0.5, ease: 'power3.out' })
        return {
          item,
          onMove: (event) => {
            if (event.pointerType !== 'mouse') return
            const bounds = item.getBoundingClientRect()
            x((event.clientX - (bounds.left + bounds.width / 2)) * 0.18)
            y((event.clientY - (bounds.top + bounds.height / 2)) * 0.18)
          },
          onLeave: () => {
            x(0)
            y(0)
          },
        }
      })

      handlers.forEach(({ item, onMove, onLeave }) => {
        item.addEventListener('pointermove', onMove)
        item.addEventListener('pointerleave', onLeave)
      })
      detach = () => {
        handlers.forEach(({ item, onMove, onLeave }) => {
          item.removeEventListener('pointermove', onMove)
          item.removeEventListener('pointerleave', onLeave)
        })
      }
    }, root)

    return () => {
      detach()
      ctx.revert()
    }
  }, [])

  return (
    <div
      ref={root}
      className="flex h-full w-full flex-wrap items-center justify-center gap-3 px-4 sm:gap-5"
    >
      {LINKS.map(({ label, href }) => (
        <a
          key={href}
          href={href}
          data-magnetic
          className="button button--outline min-h-11 px-5 will-change-transform"
        >
          {label}
          <ArrowUpRight size={15} strokeWidth={1.7} aria-hidden="true" />
        </a>
      ))}
    </div>
  )
}
