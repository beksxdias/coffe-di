import { useMemo, type ReactNode } from 'react'
import * as THREE from 'three'
import type { LayerId } from '../data/layers'
import type { Selection } from '../data/types'
import { BerryLayer, Crunch, Curl, Dollop, Drip, Mousse, PistachioCrumbs, Shard, Sponge, Strawberry } from './CakeLayers'
import { organic } from './materials'
import { getQuality } from './quality'

const sponge: Record<string, string> = { vanilla: '#efd08e', chocolate: '#5b3420', honey: '#c98a3e', velvet: '#6e1016' }
const filling: Record<string, string> = { strawberry: '#b5162a', mango: '#ea9a16', caramel: '#a8591c', blueberry: '#40204f' }
const mousse: Record<string, string> = { pistachio: '#a9b673', milk: '#f6e8d2', choco: '#6b4029', coffee: '#c39a72' }

const ring = (n: number, r: number, y: number, off = 0) =>
  Array.from({ length: n }, (_, i) => {
    const a = ((i + off) / n) * Math.PI * 2
    return { p: [Math.cos(a) * r, y, -Math.sin(a) * r] as [number, number, number], a }
  })

function Decor({ on }: { on: string[] }) {
  const has = (id: string) => on.includes(id)
  const top = has('drip') ? 0.025 : -0.005
  const crumbs = getQuality().crumbs
  const spread = useMemo(() => (rnd: () => number): [number, number, number] => {
    const t = rnd() * Math.PI * 2, r = Math.sqrt(rnd()) * 0.86
    return [Math.cos(t) * r, 0.045, Math.sin(t) * r]
  }, [])
  return (
    <group>
      {has('drip') && <Drip />}
      {has('cream') && ring(10, 1.1, top).map((x, i) => <Dollop key={i} position={x.p} scale={0.56} />)}
      {has('berries') && ring(5, has('cream') ? 0.62 : 0.86, top + 0.24, 0.3).map((x, i) => (
        <Strawberry key={i} half={i % 2 === 1} position={x.p} rotation={i % 2 ? [0.3, x.a + Math.PI / 2, Math.PI - 0.2] : [2.7, x.a, 0.2]} scale={0.48} />
      ))}
      {has('curls') && (
        <>
          <Shard position={[-0.2, top + 0.02, -0.15]} rotation={[-0.15, 0.4, 0.1]} scale={0.9} />
          <Shard position={[0.2, top + 0.02, -0.05]} rotation={[-0.12, -0.5, -0.2]} scale={0.75} />
          <Curl position={[0.1, top + 0.1, 0.32]} rotation={[Math.PI / 2, 0.1, 1.2]} scale={0.8} />
          <Curl position={[-0.25, top + 0.1, 0.4]} rotation={[Math.PI / 2, -0.1, 2.2]} scale={0.7} />
        </>
      )}
      {has('nuts') && <PistachioCrumbs count={crumbs} seed={9} spread={spread} />}
    </group>
  )
}

/** Превращает выбор покупателя в слои 3D-торта. */
export function useBuilderLayers(sel: Selection): Partial<Record<LayerId, ReactNode>> {
  const v = (g: string) => sel[g]?.[0]
  const paste = useMemo(() => {
    const color = mousse[v('mousse') ?? 'milk']
    return organic({ key: 'paste2', color: new THREE.Color(color).multiplyScalar(0.8), roughness: 0.5, height: 'return n(p*1.6).r;', bump: 0.04 })
  }, [sel.mousse])
  return {
    sponge: <Sponge color={sponge[v('flavor') ?? 'vanilla']} />,
    crunch: <Crunch paste={paste} />,
    berry: <BerryLayer color={filling[v('filling') ?? 'strawberry']} />,
    mousse: <Mousse color={mousse[v('mousse') ?? 'milk']} />,
    decor: <Decor on={sel.decor ?? []} />,
  }
}
