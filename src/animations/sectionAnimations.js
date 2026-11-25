import { gsap } from './gsapSetup'

export function revealOnScroll(
  targets,
  trigger,
  { start = 'top 82%', stagger = 0.08, y = 24 } = {},
) {
  const items = Array.isArray(targets) ? targets : [targets]
  if (!items.length) return null

  return gsap.fromTo(
    items,
    { autoAlpha: 0, y },
    {
      autoAlpha: 1,
      y: 0,
      duration: 0.8,
      stagger,
      ease: 'power3.out',
      clearProps: 'opacity,visibility,transform',
      scrollTrigger: { trigger, start, once: true },
    },
  )
}
