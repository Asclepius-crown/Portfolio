import { gsap } from './gsapSetup'

export function playHeroEntrance(root) {
  const q = gsap.utils.selector(root)

  return gsap
    .timeline({ defaults: { ease: 'power3.out' }, delay: 0.15 })
    .from(q('[data-hero-eyebrow]'), {
      autoAlpha: 0,
      y: 14,
      duration: 0.6,
    })
    .from(
      q('[data-hero-title-line]'),
      { yPercent: 112, duration: 1.05, stagger: 0.12 },
      '-=0.3',
    )
    .from(
      q('[data-hero-copy]'),
      { autoAlpha: 0, y: 22, duration: 0.7 },
      '-=0.65',
    )
    .fromTo(
      q('[data-hero-cta]'),
      { autoAlpha: 0, y: 18 },
      {
        autoAlpha: 1,
        y: 0,
        duration: 0.6,
        stagger: 0.09,
        // Drop GSAP inline styles so the CSS hover transform still applies.
        clearProps: 'opacity,visibility,transform',
      },
      '-=0.45',
    )
    .from(
      q('[data-hero-scene]'),
      { autoAlpha: 0, scale: 0.88, duration: 1.1, ease: 'power2.out' },
      '-=1.25',
    )
    .from(
      q('[data-hero-footer] > *'),
      { autoAlpha: 0, y: 12, duration: 0.55, stagger: 0.08 },
      '-=0.7',
    )
}

export function createHeroScroll(root) {
  const q = gsap.utils.selector(root)

  return gsap.timeline({
    scrollTrigger: {
      trigger: root,
      start: 'top top',
      end: 'bottom top',
      scrub: 1,
      invalidateOnRefresh: true,
    },
  })
    .to(q('[data-hero-title]'), { yPercent: -10, ease: 'none' }, 0)
    .to(q('[data-hero-scene]'), { yPercent: 12, ease: 'none' }, 0)
    .to(q('[data-hero-footer]'), { y: 24, autoAlpha: 0.25, ease: 'none' }, 0)
}
