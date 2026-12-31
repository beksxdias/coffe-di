import { createRoot } from 'react-dom/client'
import { Canvas } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'
import { CakeRig, newRigState } from './three/CakeRig'
import { Effects } from './three/Effects'
import { StudioLight } from './three/StudioLight'
import { useBuilderLayers } from './three/builderLayers'
const q = new URLSearchParams(location.search)
const n = (k: string, d: number) => +(q.get(k) ?? d)
const sel = { size: ['1'], flavor: ['chocolate'], filling: ['strawberry'], mousse: ['coffee'], decor: ['drip', 'berries', 'cream', 'nuts'] }
function Lab() {
  const rig = useRef({ ...newRigState(), explode: n('e', 0) })
  const custom = useBuilderLayers(sel)
  return (
    <Canvas shadows={{ type: THREE.PCFSoftShadowMap }} dpr={2} gl={{ antialias: true, alpha: true, toneMapping: THREE.NeutralToneMapping }}
      camera={{ fov: 26, position: [n('x', 0), n('y', 2.6), n('z', 9.5)] }} onCreated={({ camera }) => camera.lookAt(0, n('t', 0.6), 0)}>
      <StudioLight /><group rotation-y={n('r', 0)}><CakeRig rig={rig} layers={q.has('custom') ? custom : undefined} /></group>{q.get('fx') !== '0' && <Effects />}
    </Canvas>
  )
}
document.body.style.background = q.get('bg') === 'none' ? 'transparent' : q.get('bg') ?? 'radial-gradient(circle at 50% 50%, #7a4a30, #2b170e 80%)'
createRoot(document.getElementById('root')!).render(<Lab />)
