import { useLayoutEffect, useRef } from 'react'
import { gsap } from '../../animations/gsapSetup'

const WORD = 'MOTION'

export default function InteractiveType() {
  const root = useRef(null)

  useLayoutEffect(() => {
    const el = root.current
    const chars = Array.from(el.querySelectorAll('[data-type-char]'))
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return undefined
    }

    let detach = () => {}
    const ctx = gsap.context(() => {
      if (!window.matchMedia('(hover: hover)').matches) {
        gsap.to(chars, {
          y: -6,
          duration: 2.4,
          ease: 'sine.inOut',
          repeat: -1,
          yoyo: true,
          stagger: { each: 0.08, from: 'center' },
        })
        return
      }

      const center = (chars.length - 1) / 2
      const movers = chars.map((char, index) => ({
        x: gsap.quickTo(char, 'x', { duration: 0.8, ease: 'power3.out' }),
        y: gsap.quickTo(char, 'y', { duration: 0.8, ease: 'power3.out' }),
        weight: (index - center) / center,
      }))

      const onMove = (event) => {
        const bounds = el.getBoundingClientRect()
        const nx = ((event.clientX - bounds.left) / bounds.width) * 2 - 1
        const ny = ((event.clientY - bounds.top) / bounds.height) * 2 - 1
        movers.forEach(({ x, y, weight }) => {
          x(nx * (3 + Math.abs(weight) * 5))
          y(ny * (2 + Math.abs(weight) * 4) + weight * 2)
        })
      }
      const onLeave = () => {
        movers.forEach(({ x, y }) => {
          x(0)
          y(0)
        })
      }

      el.addEventListener('pointermove', onMove)
      el.addEventListener('pointerleave', onLeave)
      detach = () => {
        el.removeEventListener('pointermove', onMove)
        el.removeEventListener('pointerleave', onLeave)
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
      className="flex h-full w-full items-center justify-center overflow-hidden px-3"
    >
      <span
        role="img"
        aria-label={WORD}
        className="flex font-display text-[clamp(2.75rem,9vw,6rem)] font-semibold leading-none tracking-[-0.07em]"
      >
        {WORD.split('').map((char, index) => (
          <span
            key={`${char}-${index}`}
            data-type-char
            aria-hidden="true"
            className="inline-block will-change-transform"
          >
            {char}
          </span>
        ))}
      </span>
    </div>
  )
}
