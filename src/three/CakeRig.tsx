import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { useRef, type ReactNode, type RefObject } from 'react'
import * as THREE from 'three'
import type { LayerId } from '../data/layers'
import { BerryLayer, Crunch, H, Mousse, shared, SignatureDecor, Sponge } from './CakeLayers'
import { standGeometry } from './geometry'
import { ceramicMaterial } from './materials'

/** Снизу вверх: базовая высота и насколько слой поднимается при разборке. */
export const stack: { id: LayerId; base: number; lift: number; h: number }[] = [
  { id: 'sponge', base: 0, lift: 0, h: H.sponge },
  { id: 'crunch', base: H.sponge - 0.02, lift: 0.78, h: H.crunch },
  { id: 'berry', base: H.sponge + H.crunch - 0.035, lift: 1.5, h: H.berry },
  { id: 'mousse', base: H.sponge + H.crunch + H.berry - 0.06, lift: 2.32, h: H.mousse },
  { id: 'decor', base: H.sponge + H.crunch + H.berry + H.mousse - 0.06, lift: 3.2, h: 0.3 },
]
export const CAKE_H = stack[4].base

export interface RigState { explode: number; y: Record<LayerId, number>; active: LayerId | null }
export const newRigState = (): RigState => ({
  explode: 0, active: null,
  y: Object.fromEntries(stack.map((s) => [s.id, s.base])) as Record<LayerId, number>,
})

interface Props {
  rig: RefObject<RigState>
  layers?: Partial<Record<LayerId, ReactNode>>
  onPick?: (id: LayerId) => void
  stand?: boolean
}

/** Пять независимых слоёв; каждый идёт к своей высоте с собственной скоростью. */
export function CakeRig({ rig, layers, onPick, stand = true }: Props) {
  const refs = useRef<Record<string, THREE.Group | null>>({})
  useFrame((_, dt) => {
    const s = rig.current
    const d = Math.min(dt, 0.05)
    stack.forEach((l, i) => {
      const g = refs.current[l.id]
      if (!g) return
      const target = l.base + l.lift * s.explode
      // при разборке первым уходит верх, при сборке первым садится низ
      const speed = s.explode > 0.5 ? 2.4 + i * 0.45 : 4.6 - i * 0.45
      g.position.y = THREE.MathUtils.damp(g.position.y, target, speed, d)
      const k = s.active === l.id ? 1.035 : 1
      g.scale.setScalar(THREE.MathUtils.damp(g.scale.x, k, 6, d))
      s.y[l.id] = g.position.y
    })
  })
  const content: Record<LayerId, ReactNode> = {
    sponge: <Sponge />, crunch: <Crunch />, berry: <BerryLayer />, mousse: <Mousse />, decor: <SignatureDecor />, ...layers,
  }
  return (
    <group>
      {stack.map((l) => (
        <group
          key={l.id} ref={(g) => { refs.current[l.id] = g }} position-y={l.base}
          onClick={onPick && ((e: ThreeEvent<MouseEvent>) => { if (e.delta < 6) { e.stopPropagation(); onPick(l.id) } })}
        >
          {content[l.id]}
        </group>
      ))}
      {stand && <mesh geometry={shared('stand', standGeometry)} material={ceramicMaterial()} receiveShadow castShadow />}
    </group>
  )
}
