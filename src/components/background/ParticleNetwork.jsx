import { useEffect, useRef } from 'react'

const TAU = Math.PI * 2
const MAX_PARTICLES = 120
const DESKTOP_LINK_DISTANCE = 132
const MOBILE_LINK_DISTANCE = 92
const DESKTOP_INTERACTION_RADIUS = 168
const MOBILE_INTERACTION_RADIUS = 100

// One canvas, different presence per section. Values are eased in the loop.
const PROFILES = {
  top: {
    density: 1,
    lines: 1,
    lineAlpha: 1,
    interaction: 1.15,
    speed: 1,
  },
  about: {
    density: 0.62,
    lines: 0.8,
    lineAlpha: 0.85,
    interaction: 0.9,
    speed: 0.68,
  },
  skills: {
    density: 0.55,
    lines: 0.72,
    lineAlpha: 0.8,
    interaction: 0.85,
    speed: 0.7,
  },
  work: {
    density: 0.38,
    lines: 0.5,
    lineAlpha: 0.55,
    interaction: 0.7,
    speed: 0.82,
  },
  services: {
    density: 0.68,
    lines: 0.85,
    lineAlpha: 0.9,
    interaction: 0.9,
    speed: 0.9,
  },
  playground: {
    density: 0.82,
    lines: 0.95,
    lineAlpha: 0.95,
    interaction: 1.35,
    speed: 1.08,
  },
  contact: {
    density: 0.5,
    lines: 0.65,
    lineAlpha: 0.7,
    interaction: 0.8,
    speed: 0.62,
  },
  default: {
    density: 0.45,
    lines: 0.6,
    lineAlpha: 0.65,
    interaction: 0.8,
    speed: 0.7,
  },
}

const STATIC_PROFILE = {
  density: 0.6,
  lines: 0.75,
  lineAlpha: 0.8,
  interaction: 0,
  speed: 0,
}

function readPalette() {
  if (document.documentElement.dataset.theme === 'light') {
    return {
      light: true,
      primary: '#2b2b2b',
      secondary: '#6f6f6f',
      accent: '#7c5cd6',
      line: '#3d3d3d',
      lineAccent: '#7c5cd6',
      halo: '124, 92, 214',
      particleAlpha: 0.56,
      lineAlpha: 0.15,
    }
  }

  return {
    light: false,
    primary: '#e6e6e6',
    secondary: '#8f8f8f',
    accent: '#8b5cf6',
    line: '#b9b9b9',
    lineAccent: '#a78bfa',
    halo: '139, 92, 246',
    particleAlpha: 0.72,
    lineAlpha: 0.2,
  }
}

export default function ParticleNetwork() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d', { alpha: true })
    if (!ctx) return undefined

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
    const mobileQuery = window.matchMedia('(max-width: 767px)')
    const pointer = {
      nx: 0.5,
      ny: 0.5,
      active: false,
      strength: 0,
    }

    let width = 0
    let height = 0
    let dpr = 1
    let palette = readPalette()
    let particles = []
    let visibility = new Float32Array(MAX_PARTICLES)
    let links = new Uint8Array(MAX_PARTICLES)
    let reduced = motionQuery.matches
    let mobile = mobileQuery.matches
    let lowPower = mobile && (navigator.hardwareConcurrency ?? 8) <= 4
    let targetProfile = PROFILES.top
    let currentProfile = { ...PROFILES.top }
    let rafId = 0
    let running = false
    let lastTime = 0
    let halo = null
    let haloRadius = 0

    const buildHalo = () => {
      haloRadius = mobile ? 96 : 150
      halo = ctx.createRadialGradient(0, 0, 0, 0, 0, haloRadius)
      halo.addColorStop(0, `rgba(${palette.halo}, 0.09)`)
      halo.addColorStop(0.45, `rgba(${palette.halo}, 0.025)`)
      halo.addColorStop(1, `rgba(${palette.halo}, 0)`)
    }

    const particleCount = () => {
      const areaScale = Math.sqrt((width * height) / (1440 * 900))
      const base = mobile ? 40 : 86
      const scaled = base * Math.min(1.35, Math.max(0.62, areaScale))
      return Math.min(
        MAX_PARTICLES,
        Math.round(lowPower ? scaled * 0.7 : scaled),
      )
    }

    const makeParticle = () => {
      const z = 0.25 + Math.random() * 0.75
      const roll = Math.random()

      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: 0,
        vy: 0,
        z,
        r: (0.55 + z * 1.15) * (mobile ? 0.85 : 1),
        phase: Math.random() * TAU,
        rate: 0.65 + Math.random() * 0.7,
        type: roll < 0.1 ? 2 : roll < 0.4 ? 1 : 0,
        rank: Math.random(),
      }
    }

    const buildParticles = () => {
      const count = particleCount()
      particles = Array.from({ length: count }, makeParticle)
      visibility = new Float32Array(count)
      links = new Uint8Array(count)
    }

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const nextWidth = Math.max(1, Math.round(rect.width))
      const nextHeight = Math.max(1, Math.round(rect.height))
      const scaleX = width > 0 ? nextWidth / width : 1
      const scaleY = height > 0 ? nextHeight / height : 1

      width = nextWidth
      height = nextHeight
      dpr = Math.min(window.devicePixelRatio || 1, mobile ? 1.5 : 2)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i]
        p.x = Math.min(width, Math.max(0, p.x * scaleX))
        p.y = Math.min(height, Math.max(0, p.y * scaleY))
      }

      buildHalo()
    }

    const updateProfile = (dt) => {
      const ease = Math.min(1, dt * 1.4)
      currentProfile.density +=
        (targetProfile.density - currentProfile.density) * ease
      currentProfile.lines +=
        (targetProfile.lines - currentProfile.lines) * ease
      currentProfile.lineAlpha +=
        (targetProfile.lineAlpha - currentProfile.lineAlpha) * ease
      currentProfile.interaction +=
        (targetProfile.interaction - currentProfile.interaction) * ease
      currentProfile.speed +=
        (targetProfile.speed - currentProfile.speed) * ease
    }

    const updateParticles = (dt, time) => {
      const pointerX = pointer.nx * width
      const pointerY = pointer.ny * height
      const interactionRadius =
        (mobile ? MOBILE_INTERACTION_RADIUS : DESKTOP_INTERACTION_RADIUS) *
        currentProfile.interaction
      const interactionSq = interactionRadius * interactionRadius
      const pointerForce = pointer.strength * (mobile ? 0.8 : 1)
      const flowEase = Math.min(1, dt * 0.9)

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i]
        const flowAngle =
          Math.sin(p.x * 0.0013 + time * 0.12 * p.rate + p.phase) * 1.65 +
          Math.cos(p.y * 0.0011 - time * 0.09 * p.rate + p.phase * 0.73) *
            1.65
        const speed = (9 + p.z * 17) * p.rate * currentProfile.speed
        const targetVx = Math.cos(flowAngle) * speed
        const targetVy = Math.sin(flowAngle) * speed

        p.vx += (targetVx - p.vx) * flowEase
        p.vy += (targetVy - p.vy) * flowEase

        if (pointerForce > 0.01 && interactionRadius > 0) {
          const dx = p.x - pointerX
          const dy = p.y - pointerY
          const distSq = dx * dx + dy * dy

          if (distSq < interactionSq && distSq > 0.01) {
            const dist = Math.sqrt(distSq)
            const falloff = 1 - dist / interactionRadius
            const force =
              falloff *
              falloff *
              420 *
              pointerForce *
              currentProfile.interaction
            const nx = dx / dist
            const ny = dy / dist

            // A small tangential component keeps the push fluid, not radial.
            p.vx += (nx - ny * 0.18) * force * dt
            p.vy += (ny + nx * 0.18) * force * dt
          }
        }

        const speedSq = p.vx * p.vx + p.vy * p.vy
        if (speedSq > 8100) {
          const scale = 90 / Math.sqrt(speedSq)
          p.vx *= scale
          p.vy *= scale
        }

        p.x += p.vx * dt
        p.y += p.vy * dt

        if (p.x < -40) p.x = width + 40
        else if (p.x > width + 40) p.x = -40
        if (p.y < -40) p.y = height + 40
        else if (p.y > height + 40) p.y = -40
      }
    }

    const drawScene = (time) => {
      ctx.clearRect(0, 0, width, height)

      const pointerX = pointer.nx * width
      const pointerY = pointer.ny * height
      const hasPointer = !reduced && pointer.strength > 0.02
      const interactionRadius =
        (mobile ? MOBILE_INTERACTION_RADIUS : DESKTOP_INTERACTION_RADIUS) *
        currentProfile.interaction
      const highlightRadius = interactionRadius * 0.85
      const highlightSq = highlightRadius * highlightRadius
      const density = currentProfile.density
      const maxDistance =
        (mobile ? MOBILE_LINK_DISTANCE : DESKTOP_LINK_DISTANCE) *
        currentProfile.lines
      const maxDistanceSq = maxDistance * maxDistance
      const lineBase = palette.lineAlpha * currentProfile.lineAlpha
      const maxLinks = mobile ? 3 : 4

      if (hasPointer && halo) {
        ctx.save()
        ctx.globalAlpha = pointer.strength * (palette.light ? 0.4 : 0.5)
        ctx.translate(pointerX, pointerY)
        ctx.fillStyle = halo
        ctx.fillRect(-haloRadius, -haloRadius, haloRadius * 2, haloRadius * 2)
        ctx.restore()
      }

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i]
        visibility[i] = Math.min(
          1,
          Math.max(0, (density - p.rank) * 4),
        )
      }

      links.fill(0)
      ctx.lineWidth = 0.7
      ctx.strokeStyle = palette.line

      // O(n²) is cheap at the capped count; use a spatial grid above ~250.
      for (let i = 0; i < particles.length; i++) {
        const a = particles[i]
        if (visibility[i] <= 0.01) continue

        for (let j = i + 1; j < particles.length; j++) {
          if (links[i] >= maxLinks) break
          if (visibility[j] <= 0.01 || links[j] >= maxLinks) continue

          const b = particles[j]
          const dx = a.x - b.x
          const dy = a.y - b.y
          const distSq = dx * dx + dy * dy
          if (distSq >= maxDistanceSq || distSq < 1) continue

          const fade = 1 - Math.sqrt(distSq) / maxDistance
          let alpha =
            fade * fade * lineBase * Math.min(visibility[i], visibility[j])
          if (alpha < 0.012) continue

          let color = palette.line

          if (hasPointer) {
            const midX = (a.x + b.x) * 0.5 - pointerX
            const midY = (a.y + b.y) * 0.5 - pointerY

            if (midX * midX + midY * midY < highlightSq) {
              color = palette.lineAccent
              alpha =
                Math.min(0.5, alpha * 2.2 + 0.02) *
                (0.6 + pointer.strength * 0.4)
            }
          }

          ctx.globalAlpha = alpha
          ctx.strokeStyle = color
          ctx.beginPath()
          ctx.moveTo(a.x, a.y)
          ctx.lineTo(b.x, b.y)
          ctx.stroke()

          links[i]++
          links[j]++
        }
      }

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i]
        if (visibility[i] <= 0.01) continue

        let alpha =
          (0.32 + p.z * 0.58) *
          palette.particleAlpha *
          visibility[i] *
          (0.82 + Math.sin(time * 0.6 + p.phase) * 0.18)
        let color =
          p.type === 2
            ? palette.accent
            : p.type === 1
              ? palette.secondary
              : palette.primary

        if (hasPointer) {
          const dx = p.x - pointerX
          const dy = p.y - pointerY

          if (dx * dx + dy * dy < highlightSq) {
            color = palette.accent
            alpha = Math.min(
              0.95,
              alpha * 1.35 + 0.08 * pointer.strength,
            )
          }
        }

        if (p.type === 2) alpha *= 0.85

        ctx.globalAlpha = alpha
        ctx.fillStyle = color
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.r, 0, TAU)
        ctx.fill()
      }

      ctx.globalAlpha = 1
    }

    const drawStatic = () => {
      pointer.active = false
      pointer.strength = 0
      Object.assign(currentProfile, STATIC_PROFILE)
      drawScene(0)
    }

    const frame = (now) => {
      if (!running) return

      const dt = lastTime
        ? Math.min((now - lastTime) / 1000, 0.05)
        : 1 / 60
      lastTime = now

      updateProfile(dt)

      const pointerTarget = pointer.active ? 1 : 0
      pointer.strength +=
        (pointerTarget - pointer.strength) *
        Math.min(1, dt * (pointerTarget ? 4 : 1.5))

      updateParticles(dt, now / 1000)
      drawScene(now / 1000)
      rafId = requestAnimationFrame(frame)
    }

    const start = () => {
      if (running || reduced || document.hidden) return
      running = true
      lastTime = 0
      rafId = requestAnimationFrame(frame)
    }

    const stop = () => {
      running = false
      if (rafId) cancelAnimationFrame(rafId)
      rafId = 0
    }

    const onPointerMove = (event) => {
      if (event.pointerType === 'touch') return
      pointer.nx = Math.min(1, Math.max(0, event.clientX / width))
      pointer.ny = Math.min(1, Math.max(0, event.clientY / height))
      pointer.active = true
    }

    const onPointerLeave = () => {
      pointer.active = false
    }

    const bindPointer = () => {
      window.addEventListener('pointermove', onPointerMove, { passive: true })
      document.documentElement.addEventListener('pointerleave', onPointerLeave)
      window.addEventListener('blur', onPointerLeave)
    }

    const unbindPointer = () => {
      window.removeEventListener('pointermove', onPointerMove)
      document.documentElement.removeEventListener(
        'pointerleave',
        onPointerLeave,
      )
      window.removeEventListener('blur', onPointerLeave)
    }

    const onResize = () => {
      resize()
      if (reduced) drawStatic()
    }

    const onVisibilityChange = () => {
      if (document.hidden) stop()
      else start()
    }

    const onMotionChange = () => {
      reduced = motionQuery.matches

      if (reduced) {
        stop()
        unbindPointer()
        drawStatic()
      } else {
        bindPointer()
        start()
      }
    }

    const onViewportChange = () => {
      mobile = mobileQuery.matches
      lowPower = mobile && (navigator.hardwareConcurrency ?? 8) <= 4
      resize()
      buildParticles()
      if (reduced) drawStatic()
    }

    const themeObserver = new MutationObserver(() => {
      palette = readPalette()
      buildHalo()
      if (reduced) drawStatic()
    })
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-theme'],
    })

    const activeSections = new Set()
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        for (let i = 0; i < entries.length; i++) {
          const entry = entries[i]
          if (entry.isIntersecting) activeSections.add(entry.target.id)
          else activeSections.delete(entry.target.id)
        }

        for (const id of activeSections) {
          targetProfile = PROFILES[id] ?? PROFILES.default
          break
        }
        if (activeSections.size === 0) targetProfile = PROFILES.default
      },
      { rootMargin: '-42% 0px -42% 0px' },
    )

    const sectionIds = [
      'top',
      'about',
      'skills',
      'work',
      'services',
      'playground',
      'contact',
    ]

    for (let i = 0; i < sectionIds.length; i++) {
      const section = document.getElementById(sectionIds[i])
      if (section) sectionObserver.observe(section)
    }

    window.addEventListener('resize', onResize)
    document.addEventListener('visibilitychange', onVisibilityChange)
    motionQuery.addEventListener('change', onMotionChange)
    mobileQuery.addEventListener('change', onViewportChange)

    resize()
    buildParticles()

    if (reduced) {
      drawStatic()
    } else {
      bindPointer()
      start()
    }

    return () => {
      stop()
      unbindPointer()
      themeObserver.disconnect()
      sectionObserver.disconnect()
      window.removeEventListener('resize', onResize)
      document.removeEventListener('visibilitychange', onVisibilityChange)
      motionQuery.removeEventListener('change', onMotionChange)
      mobileQuery.removeEventListener('change', onViewportChange)
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 h-full w-full"
    />
  )
}
