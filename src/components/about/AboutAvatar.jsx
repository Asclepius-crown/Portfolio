import { useEffect, useRef } from 'react'

const ROTATE_Y = 3
const ROTATE_X = 2
const SHIFT = 4
const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

export default function AboutAvatar({ src, fallbackSrc }) {
  const container = useRef(null)
  const tilt = useRef(null)

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined

    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)')
    const target = { x: 0, y: 0 }
    const current = { x: 0, y: 0 }
    let last = performance.now()
    let frame = 0

    const onMove = (event) => {
      if (!finePointer.matches) return
      const bounds = container.current.getBoundingClientRect()
      target.x = clamp(((event.clientX - bounds.left) / bounds.width) * 2 - 1, -1, 1)
      target.y = clamp(((event.clientY - bounds.top) / bounds.height) * 2 - 1, -1, 1)
    }
    const onLeave = () => {
      target.x = 0
      target.y = 0
    }

    const node = container.current
    node.addEventListener('pointermove', onMove)
    node.addEventListener('pointerleave', onLeave)

    const tick = (now) => {
      const lerp = 1 - Math.exp(-(now - last) / 220)
      last = now
      current.x += (target.x - current.x) * lerp
      current.y += (target.y - current.y) * lerp

      if (tilt.current) {
        tilt.current.style.transform =
          `perspective(900px) rotateY(${(current.x * ROTATE_Y).toFixed(2)}deg) rotateX(${(-current.y * ROTATE_X).toFixed(2)}deg) translate3d(${(current.x * SHIFT).toFixed(2)}px, ${(current.y * SHIFT * 0.75).toFixed(2)}px, 0)`
      }

      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)

    return () => {
      node.removeEventListener('pointermove', onMove)
      node.removeEventListener('pointerleave', onLeave)
      cancelAnimationFrame(frame)
    }
  }, [])

  const onError = (event) => {
    const image = event.currentTarget
    if (image.dataset.fallback) return
    image.dataset.fallback = 'true'
    image.src = fallbackSrc
  }

  return (
    <div ref={container} data-about-avatar aria-hidden="true" className="relative h-full w-full">
      <div data-about-avatar-float className="about-avatar-float h-full w-full">
        <div ref={tilt} data-about-avatar-tilt className="h-full w-full">
          <img
            src={src}
            onError={onError}
            alt=""
            loading="lazy"
            decoding="async"
            draggable="false"
            className="h-full w-full object-contain"
          />
        </div>
      </div>
    </div>
  )
}
