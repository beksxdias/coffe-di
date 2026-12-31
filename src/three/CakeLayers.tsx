import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import {
  calyxGeometry, curlGeometry, discGeometry, dollopGeometry, dripGeometry, kataifiStrand, nutChunk,
  shardGeometry, strawberryGeometry, strawberrySeedsGeometry,
} from './geometry'
import {
  berryJelly, glaze, kataifiMaterial, leafMaterial, nutMaterial, pistachioPaste, seedMaterial, spongeMaterial,
  strawberrySkin, velourMousse, whippedCream, whiteChocolate,
} from './materials'
import { mulberry } from './noiseVolume'
import { getQuality } from './quality'

export const R = 1.5
export const H = { sponge: 0.46, crunch: 0.2, berry: 0.26, mousse: 0.74 }
const MOUSSE_BEVEL = 0.2
const TAU = Math.PI * 2

/* Геометрии общие для всех сцен: считаются один раз при первом обращении. */
const cache = new Map<string, unknown>()
export function shared<T>(key: string, make: () => T): T {
  if (!cache.has(key)) cache.set(key, make())
  return cache.get(key) as T
}

type V3 = [number, number, number]

export function Sponge({ color = '#efd08e' }: { color?: string }) {
  const q = getQuality()
  const geo = shared('sponge', () => discGeometry(R - 0.02, H.sponge, 0.05, { bevelBottom: 0.045, wobble: 0.014, seed: 1.3, seg: q.segments }))
  const mat = useMemo(() => spongeMaterial(color), [color])
  return <mesh geometry={geo} material={mat} castShadow receiveShadow />
}

/** Паста + тысячи нитей катаифи инстансами. */
export function Crunch({ paste, strandTint = '#e2a04c' }: { paste?: THREE.Material; strandTint?: string }) {
  const q = getQuality()
  const geo = shared('crunch', () => discGeometry(R - 0.05, H.crunch, 0.05, { wobble: 0.02, seed: 4.1, seg: q.segments }))
  const strands = shared('strands', () => [0, 1, 2].map(kataifiStrand))
  const nut = shared('nut', () => nutChunk(1))
  const refs = useRef<(THREE.InstancedMesh | null)[]>([])
  const nuts = useRef<THREE.InstancedMesh>(null)
  const per = Math.floor(q.strands / 3)
  const nutCount = Math.floor(q.crumbs * 0.8)

  useLayoutEffect(() => {
    const rnd = mulberry(21)
    const o = new THREE.Object3D()
    const c = new THREE.Color(), light = new THREE.Color(strandTint), dark = new THREE.Color(strandTint).multiplyScalar(0.55)
    refs.current.forEach((mesh) => {
      if (!mesh) return
      for (let i = 0; i < per; i++) {
        const t = rnd() * TAU
        const rim = rnd() < 0.68
        if (rim) {
          const r = R - 0.085 + rnd() * 0.05
          o.position.set(Math.cos(t) * r, 0.02 + rnd() * (H.crunch - 0.03), -Math.sin(t) * r)
          o.rotation.set((rnd() - 0.5) * 0.9, t + Math.PI / 2 + (rnd() - 0.5) * 0.7, (rnd() - 0.5) * 0.9)
        } else {
          const r = Math.sqrt(rnd()) * (R - 0.12)
          o.position.set(Math.cos(t) * r, H.crunch - 0.005 + rnd() * 0.02, -Math.sin(t) * r)
          o.rotation.set((rnd() - 0.5) * 0.35, rnd() * TAU, (rnd() - 0.5) * 0.35)
        }
        o.scale.setScalar(0.7 + rnd() * 0.6)
        o.updateMatrix()
        mesh.setMatrixAt(i, o.matrix)
        mesh.setColorAt(i, c.copy(dark).lerp(light, 0.25 + rnd() * 0.85))
      }
      mesh.instanceMatrix.needsUpdate = true
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
      mesh.computeBoundingSphere()
    })
    scatterNuts(nuts.current, nutCount, 33, (rnd2) => {
      const t = rnd2() * TAU
      return rnd2() < 0.55
        ? [Math.cos(t) * (R - 0.05), 0.04 + rnd2() * (H.crunch - 0.08), Math.sin(t) * (R - 0.05)]
        : (() => { const r = Math.sqrt(rnd2()) * (R - 0.15); return [Math.cos(t) * r, H.crunch, Math.sin(t) * r] as V3 })()
    })
  }, [per, nutCount, strandTint])

  return (
    <group>
      <mesh geometry={geo} material={paste ?? pistachioPaste()} castShadow receiveShadow />
      {strands.map((g, i) => (
        <instancedMesh key={i} ref={(m) => { refs.current[i] = m }} args={[g, kataifiMaterial(), per]} receiveShadow castShadow={!q.mobile} />
      ))}
      <instancedMesh ref={nuts} args={[nut, nutMaterial(), nutCount]} castShadow receiveShadow />
    </group>
  )
}

function scatterNuts(mesh: THREE.InstancedMesh | null, count: number, seed: number, place: (r: () => number) => V3, scale: [number, number] = [0.6, 1.1]) {
  if (!mesh) return
  const rnd = mulberry(seed)
  const o = new THREE.Object3D(), c = new THREE.Color()
  const tones = ['#93a63c', '#7a8f33', '#b0bb58', '#6d7a2c', '#7d5a48', '#a3ab4c'].map((t) => new THREE.Color(t))
  for (let i = 0; i < count; i++) {
    o.position.set(...place(rnd))
    o.rotation.set(rnd() * 6, rnd() * 6, rnd() * 6)
    o.scale.setScalar(scale[0] + rnd() * (scale[1] - scale[0]))
    o.updateMatrix()
    mesh.setMatrixAt(i, o.matrix)
    mesh.setColorAt(i, c.copy(tones[Math.floor(rnd() * tones.length)]))
  }
  mesh.instanceMatrix.needsUpdate = true
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  mesh.computeBoundingSphere()
}

export function BerryLayer({ color = '#b5162a' }: { color?: string }) {
  const q = getQuality()
  const geo = shared('berryLayer', () => discGeometry(R - 0.035, H.berry, 0.08, { bevelBottom: 0.07, wobble: 0.022, seed: 2.2, seg: q.segments }))
  const mat = useMemo(() => berryJelly(color), [color])
  return <mesh geometry={geo} material={mat} castShadow receiveShadow />
}

export function Mousse({ color = '#a9b673' }: { color?: string }) {
  const q = getQuality()
  const geo = shared('mousse', () => discGeometry(R, H.mousse, MOUSSE_BEVEL, { bevelBottom: 0.05, wobble: 0.006, seed: 0.4, seg: q.segments }))
  const mat = useMemo(() => velourMousse(color), [color])
  return <mesh geometry={geo} material={mat} castShadow receiveShadow />
}

/** Белая глазурь лежит в координатах верха мусса (y=0 — верх). */
export function Drip({ color = '#fff8ec' }: { color?: string }) {
  const q = getQuality()
  const geo = shared('drip', () => {
    const g = dripGeometry(R, H.mousse, MOUSSE_BEVEL, 7, q.dripSegments)
    g.translate(0, -H.mousse, 0)
    return g
  })
  const mat = useMemo(() => glaze(color), [color])
  return <mesh geometry={geo} material={mat} castShadow receiveShadow />
}

export function Strawberry({ half = false, position, rotation, scale = 0.4 }: { half?: boolean; position: V3; rotation: V3; scale?: number }) {
  const k = half ? 'H' : 'W'
  const body = shared('sb' + k, () => strawberryGeometry(half))
  const seeds = shared('ss' + k, () => strawberrySeedsGeometry(half))
  const leaf = shared('sl' + k, () => calyxGeometry(half))
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh geometry={body} material={strawberrySkin()} castShadow receiveShadow />
      <mesh geometry={seeds} material={seedMaterial()} />
      <mesh geometry={leaf} material={leafMaterial()} castShadow />
    </group>
  )
}

const dollopGeo = () => shared('dollop', dollopGeometry)
export function Dollop({ position, scale, material }: { position: V3; scale: number; material?: THREE.Material }) {
  return <mesh geometry={dollopGeo()} material={material ?? whippedCream()} position={position} scale={scale} rotation-y={position[0] * 9} castShadow receiveShadow />
}

export function Curl({ position, rotation, scale = 1, material }: { position: V3; rotation: V3; scale?: number; material?: THREE.Material }) {
  return <mesh geometry={shared('curl', () => curlGeometry())} material={material ?? whiteChocolate()} position={position} rotation={rotation} scale={scale} castShadow receiveShadow />
}

export function Shard({ position, rotation, scale = 1, material }: { position: V3; rotation: V3; scale?: number; material?: THREE.Material }) {
  return <mesh geometry={shared('shard', () => shardGeometry())} material={material ?? whiteChocolate()} position={position} rotation={rotation} scale={scale} castShadow receiveShadow />
}

export function PistachioCrumbs({ count, seed = 5, spread }: { count: number; seed?: number; spread?: (r: () => number) => V3 }) {
  const ref = useRef<THREE.InstancedMesh>(null)
  const geo = shared('nut', () => nutChunk(1))
  useLayoutEffect(() => {
    scatterNuts(ref.current, count, seed, spread ?? ((rnd) => {
      // полумесяцем вдоль края, гуще у ягод
      const t = 0.1 + (rnd() + rnd()) * 0.5 * Math.PI * 1.45
      const r = 0.8 + (rnd() - 0.5) * 0.95
      return [Math.cos(t) * r, 0.05, -Math.sin(t) * r]
    }), [0.45, 1])
  }, [count, seed, spread])
  return <instancedMesh ref={ref} args={[geo, nutMaterial(), count]} castShadow receiveShadow />
}

/** Полная композиция декора фирменного торта: полумесяц из крема, ягод и белого шоколада. */
export function SignatureDecor() {
  const q = getQuality()
  const at = (deg: number, r: number, y = 0.02): V3 => [Math.cos((deg * Math.PI) / 180) * r, y, -Math.sin((deg * Math.PI) / 180) * r]
  return (
    <group>
      <Drip />
      <PistachioCrumbs count={q.crumbs} />
      <Dollop position={at(352, 1.0)} scale={0.44} />
      <Dollop position={at(22, 1.06)} scale={0.62} />
      <Dollop position={at(55, 0.98)} scale={0.5} />
      <Dollop position={at(88, 1.08)} scale={0.66} />
      <Dollop position={at(125, 1.0)} scale={0.54} />
      <Dollop position={at(158, 1.05)} scale={0.64} />
      <Dollop position={at(192, 1.02)} scale={0.5} />
      <Dollop position={at(220, 1.06)} scale={0.36} />
      <Dollop position={at(60, 0.55)} scale={0.42} />
      <Dollop position={at(150, 0.55)} scale={0.38} />

      <Strawberry position={at(40, 0.72, 0.29)} rotation={[2.5, 0.4, 0.3]} scale={0.5} />
      <Strawberry position={at(112, 0.72, 0.31)} rotation={[2.75, -0.5, -0.35]} scale={0.54} />
      <Strawberry half position={at(5, 1.02, 0.27)} rotation={[0.45, 2.1, Math.PI - 0.25]} scale={0.46} />
      <Strawberry half position={at(176, 0.86, 0.28)} rotation={[-0.35, 3.5, Math.PI + 0.3]} scale={0.48} />
      <Strawberry half position={at(322, 1.0, 0.16)} rotation={[-1.05, 0.5, 2.6]} scale={0.4} />
      <Strawberry position={at(206, 0.98, 0.21)} rotation={[1.75, 0.3, -0.9]} scale={0.38} />

      <Shard position={at(76, 0.78, 0.08)} rotation={[-0.18, 0.5, 0.12]} scale={0.95} />
      <Shard position={at(98, 0.98, 0.1)} rotation={[-0.1, -0.25, -0.22]} scale={0.8} />
      <Shard position={at(140, 0.8, 0.08)} rotation={[-0.2, 0.9, 0.24]} scale={0.7} />

      <Curl position={at(300, 0.92, 0.12)} rotation={[Math.PI / 2, 0.1, 0.9]} scale={0.85} />
      <Curl position={at(262, 0.78, 0.1)} rotation={[Math.PI / 2, -0.12, 2.1]} scale={0.7} />
      <Curl position={at(25, 0.42, 0.13)} rotation={[Math.PI / 2, 0.25, 2.5]} scale={0.95} />
      <Curl position={at(180, 0.4, 0.12)} rotation={[Math.PI / 2, -0.2, 0.4]} scale={0.8} />
    </group>
  )
}
