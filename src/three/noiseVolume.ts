import * as THREE from 'three'

/**
 * Бесшовный 3D-объём шума: R — fbm, G — крупные ячейки (поры бисквита), B — мелкие ячейки.
 * Один раз считается на CPU и заменяет текстуры: материалам не нужны UV и сетевые загрузки.
 */
const SIZE = 64
let cached: THREE.Data3DTexture | null = null

export function mulberry(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const smooth = (t: number) => t * t * (3 - 2 * t)

function valueLattice(period: number, seed: number) {
  const rnd = mulberry(seed)
  const data = new Float32Array(period ** 3).map(() => rnd())
  const at = (x: number, y: number, z: number) =>
    data[(x % period) + (y % period) * period + (z % period) * period * period]
  return (x: number, y: number, z: number) => {
    const px = x * period, py = y * period, pz = z * period
    const x0 = Math.floor(px), y0 = Math.floor(py), z0 = Math.floor(pz)
    const fx = smooth(px - x0), fy = smooth(py - y0), fz = smooth(pz - z0)
    const l = (a: number, b: number, t: number) => a + (b - a) * t
    return l(
      l(l(at(x0, y0, z0), at(x0 + 1, y0, z0), fx), l(at(x0, y0 + 1, z0), at(x0 + 1, y0 + 1, z0), fx), fy),
      l(l(at(x0, y0, z0 + 1), at(x0 + 1, y0, z0 + 1), fx), l(at(x0, y0 + 1, z0 + 1), at(x0 + 1, y0 + 1, z0 + 1), fx), fy),
      fz,
    )
  }
}

function cellLattice(period: number, seed: number) {
  const rnd = mulberry(seed)
  const pts = new Float32Array(period ** 3 * 3).map(() => rnd())
  return (x: number, y: number, z: number) => {
    const px = x * period, py = y * period, pz = z * period
    const cx = Math.floor(px), cy = Math.floor(py), cz = Math.floor(pz)
    let best = 9
    for (let k = -1; k <= 1; k++)
      for (let j = -1; j <= 1; j++)
        for (let i = -1; i <= 1; i++) {
          const gx = cx + i, gy = cy + j, gz = cz + k
          const id = (((gx + period) % period) + ((gy + period) % period) * period + ((gz + period) % period) * period * period) * 3
          const dx = gx + pts[id] - px, dy = gy + pts[id + 1] - py, dz = gz + pts[id + 2] - pz
          const d = dx * dx + dy * dy + dz * dz
          if (d < best) best = d
        }
    return Math.min(1, Math.sqrt(best))
  }
}

export function getNoiseVolume() {
  if (cached) return cached
  const o1 = valueLattice(5, 1), o2 = valueLattice(11, 2), o3 = valueLattice(23, 3)
  const big = cellLattice(6, 4), small = cellLattice(13, 5)
  const data = new Uint8Array(SIZE ** 3 * 4)
  let i = 0
  for (let z = 0; z < SIZE; z++)
    for (let y = 0; y < SIZE; y++)
      for (let x = 0; x < SIZE; x++) {
        const u = x / SIZE, v = y / SIZE, w = z / SIZE
        data[i++] = (o1(u, v, w) * 0.55 + o2(u, v, w) * 0.3 + o3(u, v, w) * 0.15) * 255
        data[i++] = big(u, v, w) * 255
        data[i++] = small(u, v, w) * 255
        data[i++] = 255
      }
  const tex = new THREE.Data3DTexture(data, SIZE, SIZE, SIZE)
  tex.format = THREE.RGBAFormat
  tex.wrapS = tex.wrapT = tex.wrapR = THREE.RepeatWrapping
  tex.minFilter = THREE.LinearMipmapLinearFilter
  tex.magFilter = THREE.LinearFilter
  tex.generateMipmaps = true
  tex.needsUpdate = true
  return (cached = tex)
}
