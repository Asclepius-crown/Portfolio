import { useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import { MathUtils } from 'three'
import SceneFallback from '../SceneFallback'

function supportsWebGL() {
  try {
    const canvas = document.createElement('canvas')
    const context = canvas.getContext('webgl2') || canvas.getContext('webgl')
    context?.getExtension('WEBGL_lose_context')?.loseContext()
    return Boolean(context)
  } catch {
    return false
  }
}

function FloatingObject({ pointer, reducedMotion, mobile }) {
  const group = useRef(null)
  const shell = useRef(null)

  useFrame((state, delta) => {
    if (reducedMotion || !group.current) return

    const step = Math.min(delta, 0.05)
    group.current.rotation.y += step * 0.18
    group.current.rotation.x = MathUtils.damp(
      group.current.rotation.x,
      -pointer.current.y * 0.28,
      2.2,
      step,
    )
    group.current.rotation.z = MathUtils.damp(
      group.current.rotation.z,
      pointer.current.x * 0.18,
      2.2,
      step,
    )
    group.current.position.y = Math.sin(state.clock.elapsedTime * 0.8) * 0.12
    if (shell.current) shell.current.rotation.y -= step * 0.1
  })

  return (
    <group ref={group}>
      <mesh>
        <icosahedronGeometry args={[1.05, 1]} />
        <meshPhysicalMaterial
          color="#cbd0d8"
          metalness={0.92}
          roughness={0.18}
          clearcoat={0.5}
          envMapIntensity={1.5}
          flatShading
        />
      </mesh>
      <mesh ref={shell} rotation={[0.4, 0, 0.2]}>
        <octahedronGeometry args={[1.65, 0]} />
        <meshStandardMaterial
          color="#9fb4ff"
          wireframe
          transparent
          opacity={0.4}
        />
      </mesh>
      {!mobile && (
        <mesh position={[1.75, -0.75, 0.4]}>
          <sphereGeometry args={[0.12, 12, 12]} />
          <meshStandardMaterial color="#ffffff" metalness={0.8} roughness={0.2} />
        </mesh>
      )}
    </group>
  )
}

export default function PlaygroundScene({ reducedMotion = false }) {
  const pointer = useRef({ x: 0, y: 0 })
  const mobile = useMemo(
    () => window.matchMedia('(max-width: 767px)').matches,
    [],
  )
  const supported = useMemo(() => supportsWebGL(), [])
  const container = useRef(null)
  const [visible, setVisible] = useState(true)

  useEffect(() => {
    const el = container.current
    if (!el) return undefined
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(entry.isIntersecting),
      { rootMargin: '120px' },
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  if (!supported) return <SceneFallback />

  const handlePointerMove = (event) => {
    const bounds = event.currentTarget.getBoundingClientRect()
    pointer.current.x = ((event.clientX - bounds.left) / bounds.width) * 2 - 1
    pointer.current.y = -(((event.clientY - bounds.top) / bounds.height) * 2 - 1)
  }

  const handlePointerLeave = () => {
    pointer.current.x = 0
    pointer.current.y = 0
  }

  return (
    <div
      ref={container}
      className="h-full w-full"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <Canvas
        dpr={mobile ? [1, 1.25] : [1, 1.5]}
        frameloop={visible && !reducedMotion ? 'always' : 'demand'}
        camera={{ position: [0, 0, 5], fov: 40 }}
        gl={{
          antialias: !mobile,
          alpha: true,
          powerPreference: 'high-performance',
        }}
      >
        <ambientLight intensity={0.4} />
        <directionalLight position={[3, 4, 5]} intensity={1.8} />
        <pointLight
          position={[-3, -2, 3]}
          intensity={8}
          color="#b9c6ff"
          distance={10}
        />
        <Environment resolution={64} frames={1}>
          <Lightformer
            form="rect"
            intensity={3}
            color="#ffffff"
            position={[0, 3, 4]}
            scale={[5, 2, 1]}
          />
          <Lightformer
            form="rect"
            intensity={2}
            color="#9fb4ff"
            position={[-3, 0, 2]}
            scale={[2, 5, 1]}
            rotation={[0, Math.PI / 3, 0]}
          />
        </Environment>
        <FloatingObject
          pointer={pointer}
          reducedMotion={reducedMotion}
          mobile={mobile}
        />
      </Canvas>
    </div>
  )
}
