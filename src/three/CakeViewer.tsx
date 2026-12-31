import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import * as THREE from 'three'
import type { LayerId } from '../data/layers'
import { CakeRig, newRigState } from './CakeRig'
import { Effects } from './Effects'
import { getQuality } from './quality'
import { StudioLight } from './StudioLight'
import { Warmup } from './Warmup'
import { stepSpin, useDragRotate, type Spin } from './useDragRotate'
import type { RefObject } from 'react'

interface Props { exploded: boolean; layers?: Partial<Record<LayerId, ReactNode>>; scale?: number; label: string }

function Stage({ exploded, layers, scale = 1, spin }: Omit<Props, 'label'> & { spin: RefObject<Spin> }) {
  const rig = useRef(newRigState())
  const g = useRef<THREE.Group>(null)
  const cakeScale = useRef<THREE.Group>(null)
  const { camera, size } = useThree()
  const k = useRef(0)
  useFrame((_, raw) => {
    const dt = Math.min(raw, 0.05)
    rig.current.explode = exploded ? 1 : 0
    k.current = THREE.MathUtils.damp(k.current, exploded ? 1 : 0, 3, dt)
    const fit = Math.max(1, 1.02 / (size.width / size.height))
    const dist = 10.4 * fit * (1 + 0.55 * k.current * (fit > 1.2 ? 0.7 : 1))
    const y = 0.45 + k.current * 1.95, el = 0.3
    camera.position.set(0, y + Math.sin(el) * dist, Math.cos(el) * dist)
    camera.lookAt(0, y, 0)
    stepSpin(spin.current, dt, 0.14)
    if (g.current) g.current.rotation.set(spin.current.pitch * 0.55, spin.current.yaw, 0)
    if (cakeScale.current) cakeScale.current.scale.setScalar(THREE.MathUtils.damp(cakeScale.current.scale.x, scale, 5, dt))
  })
  return <group ref={g}><group ref={cakeScale}><CakeRig rig={rig} layers={layers} /></group></group>
}

/** Самостоятельный просмотрщик торта: страница товара и конструктор. */
export default function CakeViewer({ label, ...p }: Props) {
  const q = getQuality()
  const wrap = useRef<HTMLDivElement>(null)
  const spin = useDragRotate(wrap)
  const [live, setLive] = useState(true)
  const [warm, setWarm] = useState(false)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setLive(e.isIntersecting))
    io.observe(wrap.current!)
    return () => io.disconnect()
  }, [])
  return (
    <div ref={wrap} className="canvas-fill grab" tabIndex={0} role="img" aria-label={label}>
      <Canvas
        shadows={{ type: THREE.PCFSoftShadowMap }} dpr={q.dpr} frameloop={live && warm ? 'always' : 'never'}
        gl={{ antialias: !q.ao, alpha: true, toneMapping: THREE.NeutralToneMapping }} camera={{ fov: 26, near: 0.5, far: 60 }}
      >
        <StudioLight />
        <Stage {...p} spin={spin} />
        <Effects />
        <Warmup onReady={() => setWarm(true)} />
      </Canvas>
    </div>
  )
}
