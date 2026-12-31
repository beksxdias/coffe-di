import { useFrame } from '@react-three/fiber'
import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { shared } from './CakeLayers'
import { beanGeometry } from './geometry'
import { beanMaterial } from './materials'
import { mulberry } from './noiseVolume'
import { getQuality } from './quality'

/** Облако зёрен под тортом: камера опускается внутрь него. */
export function Beans({ y = -11, visible }: { y?: number; visible: () => boolean }) {
  const ref = useRef<THREE.InstancedMesh>(null)
  const count = getQuality().beans
  const data = useMemo(() => {
    const rnd = mulberry(77)
    // на вертикальном экране облако уже
    const k = Math.min(1, Math.max(0.42, innerWidth / innerHeight / 1.6))
    return Array.from({ length: count }, () => {
      const z = -9 + rnd() * 17
      const spread = (3 + (8 - z) * 0.42) * k
      let x = (rnd() - 0.5) * 2 * spread
      // коридор для текста
      if (Math.abs(x) < 1.1 * k) x += Math.sign(x || 1) * 1.1 * k
      return { p: [x, (rnd() - 0.5) * 7, z], r: [rnd() * 6, rnd() * 6, rnd() * 6], v: [(rnd() - 0.5) * 0.5, (rnd() - 0.5) * 0.5], s: 0.3 + rnd() * 0.24 }
    })
  }, [count])
  const o = useMemo(() => new THREE.Object3D(), [])
  const place = (t: number) => {
    const m = ref.current!
    data.forEach((b, i) => {
      o.position.set(b.p[0], b.p[1] + Math.sin(t * 0.5 + i) * 0.12, b.p[2])
      o.rotation.set(b.r[0] + t * b.v[0], b.r[1] + t * b.v[1], b.r[2])
      o.scale.setScalar(b.s)
      o.updateMatrix()
      m.setMatrixAt(i, o.matrix)
    })
    m.instanceMatrix.needsUpdate = true
  }
  useLayoutEffect(() => { place(0); ref.current!.frustumCulled = false }, []) // eslint-disable-line
  useFrame(({ clock }) => {
    const on = visible()
    ref.current!.visible = on
    if (on) place(clock.elapsedTime)
  })
  return <instancedMesh ref={ref} position-y={y} args={[shared('bean', beanGeometry), beanMaterial(), count]} />
}
