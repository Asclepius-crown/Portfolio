import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import { MathUtils } from 'three'
import SceneFallback from './SceneFallback'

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

function Sculpture({ pointer, reducedMotion, detail }) {
  const group = useRef(null)
  const ring = useRef(null)

  useFrame((state, delta) => {
    const mesh = group.current
    if (!mesh || reducedMotion) return

    const step = Math.min(delta, 0.05)
    mesh.rotation.y += step * 0.13
    mesh.rotation.x = MathUtils.damp(
      mesh.rotation.x,
      -pointer.current.y * 0.26,
      2.4,
      step,
    )
    mesh.rotation.z = MathUtils.damp(
      mesh.rotation.z,
      pointer.current.x * 0.16,
      2.4,
      step,
    )
    mesh.position.y = Math.sin(state.clock.elapsedTime * 0.7) * 0.1
    if (ring.current) ring.current.rotation.z -= step * 0.06
  })

  return (
    <group ref={group}>
      <mesh rotation={[0.35, 0.2, 0]}>
        <torusKnotGeometry args={[1, 0.31, detail, 24, 2, 3]} />
        <meshPhysicalMaterial
          color="#d8d8d8"
          metalness={1}
          roughness={0.16}
          clearcoat={0.55}
          clearcoatRoughness={0.12}
          envMapIntensity={1.6}
        />
      </mesh>
      <mesh ref={ring} rotation={[Math.PI / 2.6, 0.35, 0]}>
        <torusGeometry args={[1.5, 0.014, 10, detail > 100 ? 96 : 64]} />
        <meshStandardMaterial
          color="#f0f0f0"
          metalness={1}
          roughness={0.2}
          envMapIntensity={1.3}
        />
      </mesh>
    </group>
  )
}

function Studio({ mobile }) {
  return (
    <>
      <ambientLight intensity={0.25} />
      <directionalLight position={[4, 5, 5]} intensity={1.6} />
      {!mobile && (
        <pointLight
          position={[-4, -2, 3]}
          intensity={12}
          color="#b9c6ff"
          distance={12}
        />
      )}
      <Environment resolution={mobile ? 128 : 256} frames={1}>
        <Lightformer
          form="rect"
          intensity={3.4}
          color="#ffffff"
          position={[0, 3, 4]}
          scale={[6, 2, 1]}
        />
        <Lightformer
          form="rect"
          intensity={2.2}
          color="#9fb4ff"
          position={[-4, 0, 2]}
          scale={[2, 6, 1]}
          rotation={[0, Math.PI / 3, 0]}
        />
        {!mobile && (
          <Lightformer
            form="circle"
            intensity={2.4}
            color="#ffffff"
            position={[3, -2, -3]}
            scale={3}
          />
        )}
      </Environment>
    </>
  )
}

export default function Scene3D({ reducedMotion = false }) {
  const pointer = useRef({ x: 0, y: 0 })
  const mobile = useMemo(
    () => window.matchMedia('(max-width: 767px)').matches,
    [],
  )
  const supported = useMemo(() => supportsWebGL(), [])
  const lowPower = useMemo(
    () => mobile && (navigator.hardwareConcurrency ?? 8) <= 4,
    [mobile],
  )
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

  const detail = mobile ? 96 : 180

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
        dpr={mobile ? [1, 1.25] : [1, 1.75]}
        frameloop={visible && !reducedMotion && !lowPower ? 'always' : 'demand'}
        camera={{ position: [0, 0, mobile ? 5.8 : 5.2], fov: 38 }}
        gl={{
          antialias: !mobile,
          alpha: true,
          powerPreference: 'high-performance',
        }}
      >
        <Suspense fallback={null}>
          <Studio mobile={mobile} />
          <group scale={mobile ? 0.85 : 1}>
            <Sculpture
              pointer={pointer}
              reducedMotion={reducedMotion}
              detail={detail}
            />
          </group>
        </Suspense>
      </Canvas>
    </div>
  )
}
