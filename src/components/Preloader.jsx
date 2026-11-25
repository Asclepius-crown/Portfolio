import { useEffect, useRef, useState } from 'react'
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useTransform,
} from 'framer-motion'

const SESSION_KEY = 'amit-portfolio-preloaded'
const EASE_OUT = [0.16, 1, 0.3, 1]
const EASE_IN_OUT = [0.76, 0, 0.24, 1]

function shouldPlay() {
  try {
    if (window.sessionStorage.getItem(SESSION_KEY) === 'done') return false
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      window.sessionStorage.setItem(SESSION_KEY, 'done')
      return false
    }
  } catch {
    // Storage may be blocked; fall back to playing once per page load.
  }
  return true
}

export default function Preloader() {
  const [active, setActive] = useState(shouldPlay)
  const progress = useMotionValue(0)
  const barRef = useRef(null)
  const lineScale = useTransform(progress, (value) => value / 100)
  const percent = useTransform(progress, (value) =>
    `${String(Math.round(value)).padStart(2, '0')}%`,
  )

  useEffect(() => {
    if (!active) return undefined

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [active])

  useEffect(() => {
    if (!active) return undefined

    progress.set(0)
    barRef.current?.setAttribute('aria-valuenow', '0')
    const unsubscribe = progress.on('change', (value) => {
      barRef.current?.setAttribute('aria-valuenow', String(Math.round(value)))
    })
    const controls = animate(progress, 100, {
      duration: 1.7,
      ease: EASE_IN_OUT,
      onComplete: () => setActive(false),
    })
    return () => {
      controls.stop()
      unsubscribe()
    }
  }, [active, progress])

  const markDone = () => {
    try {
      window.sessionStorage.setItem(SESSION_KEY, 'done')
    } catch {
      // Nothing to persist if storage is blocked.
    }
  }

  return (
    <AnimatePresence onExitComplete={markDone}>
      {active && (
        <motion.div
          key="preloader"
          className="edge-padding fixed inset-0 z-[100] flex flex-col justify-between bg-[#0a0a0a] pt-8 text-white sm:pt-10"
          initial={{ y: 0 }}
          exit={{ y: '-100%' }}
          transition={{ duration: 0.9, ease: EASE_IN_OUT }}
          role="status"
          aria-label="Loading portfolio"
        >
          <div className="flex items-center justify-between text-[0.65rem] uppercase tracking-[0.28em] text-white/60">
            <span>AR / Portfolio</span>
            <span>Creative Developer</span>
          </div>

          <div className="font-display text-[clamp(4rem,17vw,13rem)] font-medium leading-[0.82] tracking-[-0.065em]">
            {['AMIT', 'RAJ.'].map((word, index) => (
              <span
                key={word}
                className="-mb-[0.08em] block overflow-hidden pb-[0.08em]"
              >
                <motion.span
                  className="block"
                  initial={{ y: '110%' }}
                  animate={{ y: 0 }}
                  transition={{
                    duration: 1.1,
                    delay: 0.15 + index * 0.12,
                    ease: EASE_OUT,
                  }}
                >
                  {word}
                </motion.span>
              </span>
            ))}
          </div>

          <div className="w-full">
            <div className="mb-4 flex items-center justify-between text-[0.65rem] uppercase tracking-[0.28em] text-white/60">
              <span>Loading…</span>
              <motion.span className="tabular-nums" aria-hidden="true">
                {percent}
              </motion.span>
            </div>
            <div
              ref={barRef}
              className="h-px w-full bg-white/15"
              role="progressbar"
              aria-label="Loading portfolio"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={0}
            >
              <motion.div
                className="h-full origin-left bg-white"
                style={{ scaleX: lineScale }}
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
