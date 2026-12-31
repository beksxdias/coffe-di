import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { mulberry } from './noiseVolume'

const TAU = Math.PI * 2
const v2 = (x: number, y: number) => new THREE.Vector2(x, y)

/** Поверхность u×v; если closed — нормали на шве сшиваются. */
export function gridSurface(
  nu: number, nv: number,
  fn: (u: number, v: number, out: THREE.Vector3) => void,
  { closed = false, flip = false, color }: { closed?: boolean; flip?: boolean; color?: (u: number, v: number, p: THREE.Vector3, out: THREE.Color) => void } = {},
) {
  const count = (nu + 1) * (nv + 1)
  const pos = new Float32Array(count * 3)
  const uv = new Float32Array(count * 2)
  const col = color ? new Float32Array(count * 3) : null
  const p = new THREE.Vector3(), c = new THREE.Color()
  let k = 0
  for (let i = 0; i <= nu; i++)
    for (let j = 0; j <= nv; j++, k++) {
      const u = i / nu, v = j / nv
      fn(u, v, p)
      p.toArray(pos, k * 3)
      uv[k * 2] = u
      uv[k * 2 + 1] = v
      if (col && color) { color(u, v, p, c); c.toArray(col, k * 3) }
    }
  const idx = new Uint32Array(nu * nv * 6)
  k = 0
  const row = nv + 1
  for (let i = 0; i < nu; i++)
    for (let j = 0; j < nv; j++) {
      const a = i * row + j, b = a + row
      idx.set(flip ? [a, a + 1, b, b, a + 1, b + 1] : [a, b, a + 1, b, b + 1, a + 1], k)
      k += 6
    }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2))
  if (col) g.setAttribute('color', new THREE.BufferAttribute(col, 3))
  g.setIndex(new THREE.BufferAttribute(idx, 1))
  g.computeVertexNormals()
  if (closed) {
    const n = g.attributes.normal as THREE.BufferAttribute
    const a = new THREE.Vector3(), b = new THREE.Vector3()
    for (let j = 0; j <= nv; j++) {
      const last = nu * row + j
      a.fromBufferAttribute(n, j).add(b.fromBufferAttribute(n, last)).normalize()
      n.setXYZ(j, a.x, a.y, a.z)
      n.setXYZ(last, a.x, a.y, a.z)
    }
  }
  return g
}

/** Профиль диска со скруглениями: снизу от центра — по боку — к центру сверху. Точки равномерны по длине. */
function discProfile(r: number, h: number, bevelTop: number, bevelBottom: number, samples: number) {
  const path = new THREE.Path()
  path.moveTo(0.0001, 0)
  path.lineTo(r - bevelBottom, 0)
  path.absarc(r - bevelBottom, bevelBottom, bevelBottom, -Math.PI / 2, 0, false)
  path.lineTo(r, h - bevelTop)
  path.absarc(r - bevelTop, h - bevelTop, bevelTop, 0, Math.PI / 2, false)
  path.lineTo(0.0001, h)
  return path.getSpacedPoints(samples)
}

const wobble = (theta: number, y: number, seed: number) =>
  Math.sin(theta * 3 + seed) * 0.5 + Math.sin(theta * 7 + seed * 2.3 + y * 5) * 0.3 + Math.sin(theta * 17 + seed * 4.1 - y * 9) * 0.2

export function discGeometry(r: number, h: number, bevelTop: number, opts: { bevelBottom?: number; wobble?: number; seed?: number; seg?: number } = {}) {
  const { bevelBottom = Math.min(bevelTop, 0.04), wobble: w = 0, seed = 0, seg = 160 } = opts
  const pts = discProfile(r, h, bevelTop, bevelBottom, 72)
  return gridSurface(seg, 72, (u, v, out) => {
    const q = pts[Math.round(v * 72)]
    const t = -u * TAU
    const rr = q.x * (1 + (w * wobble(-t, q.y, seed)) / r)
    out.set(Math.cos(t) * rr, q.y + (q.x < r * 0.9 && v > 0.5 ? w * 0.4 * Math.sin(q.x * 9 + t * 2) * Math.min(1, q.x) : 0), Math.sin(t) * rr)
  }, { closed: true })
}

/** Глазурь, стекающая по форме мусса неровными каплями. */
export function dripGeometry(r: number, h: number, bevel: number, seed = 7, seg = 560) {
  const rnd = mulberry(seed)
  const drips: { a: number; w: number; l: number }[] = []
  let a = 0
  while (a < TAU - 0.12) {
    drips.push({ a, w: 0.055 + rnd() * 0.05, l: 0.06 + Math.pow(rnd(), 1.4) * (h - bevel) * 0.72 })
    a += 0.17 + rnd() * 0.2
  }
  const base = 0.07
  const len = (t: number) => {
    let l = base + 0.02 * Math.sin(t * 5)
    for (const d of drips) {
      let x = Math.abs(t - d.a)
      x = Math.min(x, TAU - x) / d.w
      if (x < 1.8) l = Math.max(l, base + d.l * (x < 1 ? Math.pow(1 - x * x, 0.42) : 0) , base + d.l * 0.3 * Math.exp(-x * x * 0.9))
    }
    return l
  }
  const flat = r - bevel, arc = (Math.PI / 2) * bevel
  const NV = 96
  return gridSurface(seg, NV, (u, v, out) => {
    const t = u * TAU
    const total = flat + arc + len(t)
    // верх — редко, бок и кончики капель — часто
    const s = v < 0.2 ? (v / 0.2) * flat * 0.96 : flat * 0.96 + ((v - 0.2) / 0.8) * (total - flat * 0.96)
    let x: number, y: number, nx: number, ny: number
    if (s < flat) { x = s; y = h; nx = 0; ny = 1 }
    else if (s < flat + arc) {
      const f = (s - flat) / bevel
      nx = Math.sin(f); ny = Math.cos(f)
      x = flat + nx * bevel; y = h - bevel + ny * bevel
    } else { x = r; y = h - bevel - (s - flat - arc); nx = 1; ny = 0 }
    const tip = 0.07
    const k = Math.max(0, (s - (total - tip)) / tip)
    const bulge = Math.exp(-Math.pow((s - (total - tip * 0.95)) / 0.075, 2)) * 0.022
    const th = (0.03 + bulge) * Math.sqrt(Math.max(0, 1 - k * k)) - 0.004 * k
    x += nx * th; y += ny * th
    out.set(Math.cos(t) * x, y, -Math.sin(t) * x)
    // лёгкая волна зеркальной поверхности
    if (s < flat) out.y += 0.006 * Math.sin(x * 4 + t * 2) * (1 - x / flat)
  }, { closed: true, flip: true })
}

/* ---------- Клубника ---------- */
const berryRadius = (v: number) => {
  // v: 0 — кончик, 1 — плодоножка
  const s = Math.sin(Math.PI * Math.pow(v, 0.72))
  return 0.5 * Math.pow(Math.max(0, s), 0.62) * (0.78 + 0.26 * v)
}
const BERRY_H = 1.22

function seedPoints() {
  const list: { t: number; v: number }[] = []
  const rows = 9
  for (let i = 0; i < rows; i++) {
    const v = 0.12 + (i / (rows - 1)) * 0.74
    const n = Math.max(4, Math.round(berryRadius(v) * 26))
    for (let k = 0; k < n; k++) list.push({ t: ((k + (i % 2) * 0.5) / n) * TAU, v })
  }
  return list
}

export function strawberryGeometry(half = false) {
  const seeds = seedPoints()
  const tmp = new THREE.Color()
  const deep = new THREE.Color('#a30f18'), bright = new THREE.Color('#cf2126'), pale = new THREE.Color('#ecb58d')
  const flesh = new THREE.Color('#e0483f'), core = new THREE.Color('#fbdcca')
  const surf = (u: number, v: number, out: THREE.Vector3) => {
    const t = u * TAU
    let r = berryRadius(v)
    for (const s of seeds) {
      const dv = (v - s.v) * BERRY_H
      if (Math.abs(dv) > 0.07) continue
      let dt = Math.abs(t - s.t)
      dt = Math.min(dt, TAU - dt) * r
      const d2 = dt * dt + dv * dv
      if (d2 < 0.006) r -= 0.022 * Math.exp(-d2 / 0.0011)
    }
    out.set(Math.cos(t) * r, (v - 0.5) * BERRY_H, -Math.sin(t) * r)
  }
  const raw = new THREE.Vector3()
  return gridSurface(72, 64, (u, v, out) => {
    surf(u, v, out)
    if (half && out.z < 0) out.z = 0
  }, {
    closed: !half,
    color: (u, v, p, out) => {
      surf(u, v, raw)
      if (half && raw.z < 0.0) {
        const edge = Math.min(1, Math.abs(p.x) / Math.max(0.02, berryRadius(v)))
        out.copy(core).lerp(flesh, smoothstep(0.1, 0.62, edge + Math.abs(v - 0.55) * 0.5)).lerp(bright, smoothstep(0.8, 0.98, edge))
      } else {
        out.copy(bright).lerp(deep, 0.35 + 0.35 * Math.sin(u * TAU * 2 + 1)).lerp(tmp.copy(pale), smoothstep(0.86, 1, v) * 0.75)
      }
    },
  })
}

/** Семечки — отдельная геометрия с тем же началом координат. */
export function strawberrySeedsGeometry(half = false) {
  const base = new THREE.SphereGeometry(0.017, 6, 5)
  base.scale(0.7, 1.35, 0.5)
  const parts: THREE.BufferGeometry[] = []
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler()
  for (const s of seedPoints()) {
    const r = berryRadius(s.v) - 0.014
    const x = Math.cos(s.t) * r, z = -Math.sin(s.t) * r
    if (half && z < 0.02) continue
    const slope = (berryRadius(s.v + 0.02) - berryRadius(s.v - 0.02)) / (0.04 * BERRY_H)
    e.set(0, Math.PI / 2 + s.t, 0)
    q.setFromEuler(e)
    m.compose(new THREE.Vector3(x, (s.v - 0.5) * BERRY_H, z), q.multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), Math.atan(slope))), new THREE.Vector3(1, 1, 1))
    parts.push(base.clone().applyMatrix4(m))
  }
  return mergeGeometries(parts)!
}

export function calyxGeometry(half = false) {
  const parts: THREE.BufferGeometry[] = []
  const N = 9
  for (let i = 0; i < N; i++) {
    const ang = (i / N) * TAU
    if (half && Math.sin(ang) > 0.25) continue
    const L = 0.4 + 0.08 * Math.sin(i * 2.7)
    const g = gridSurface(6, 10, (u, v, out) => {
      const w = 0.085 * Math.sin(Math.PI * Math.min(1, v * 0.92 + 0.08)) * (1 - v * 0.25)
      const x = (u - 0.5) * 2 * w
      out.set(v * L, 0.60 - 0.10 * v * v * 2 + 0.16 * v * v * v * (1 + 0.5 * Math.sin(i)) - Math.abs(x) * 0.5, x)
    })
    g.rotateY(ang)
    parts.push(g)
  }
  const stem = new THREE.CylinderGeometry(0.022, 0.03, 0.2, 7).toNonIndexed()
  stem.translate(0, 0.68, 0)
  const nonIdx = parts.map((p) => p.toNonIndexed())
  return mergeGeometries([...nonIdx, stem])!
}

/* ---------- Декор ---------- */

/** Белая шоколадная стружка: лента, скрученная в спираль. */
export function curlGeometry(turns = 1.7, length = 0.9, radius = 0.085, cone = 0.25) {
  const T = 0.007
  const face = (side: number) =>
    gridSurface(54, 14, (u, v, out) => {
      const a = u * turns * TAU
      const r = radius * (0.38 + 0.62 * u) * (1 + cone * (v - 0.5)) + side * T
      const jag = 0.02 * Math.sin(u * 31) * (v > 0.96 || v < 0.04 ? 1 : 0)
      out.set(Math.cos(a) * r, (v - 0.5) * length + u * 0.07 + jag, Math.sin(a) * r)
    })
  return mergeGeometries([face(0), face(1)])!
}

/** Тонкая изогнутая пластина темперированного шоколада. */
export function shardGeometry(w = 0.62, h = 1, bend = 0.55) {
  return gridSurface(56, 40, (u, v, out) => {
    const a = u * TAU
    const half = (w / 2) * Math.pow(Math.sin(Math.PI * Math.min(1, 0.2 + v * 0.8)), 0.55) * (1 - 0.12 * v)
    const c = Math.cos(a), s = Math.sin(a)
    const x = Math.sign(c) * Math.pow(Math.abs(c), 0.5) * half
    const y = v * h + 0.05 * Math.sin(x * 9) * v
    out.set(x + 0.08 * Math.sin(v * 3), y, s * 0.011 + bend * x * x + 0.16 * y * y)
  }, { closed: true })
}

/** Отсаженная «капля» крема с мягким завитком. */
export function dollopGeometry() {
  return gridSurface(48, 30, (u, v, out) => {
    const t = u * TAU
    const y = v
    let r = Math.pow(Math.max(0, 1 - Math.pow(y, 1.9)), 0.62) * 0.5
    r *= 0.9 + 0.12 * Math.sin(Math.min(1, y * 2.4) * Math.PI) + 0.035 * Math.sin(t * 7 + y * 7) * (1 - y * 0.6)
    r = Math.max(0, r - 0.0)
    const twist = Math.pow(y, 6) * 0.09
    out.set(Math.cos(t) * r + twist, y * 0.66 - Math.pow(y, 8) * 0.03, -Math.sin(t) * r)
  }, { closed: true })
}

export function kataifiStrand(variant: number) {
  const rnd = mulberry(100 + variant)
  const pts = Array.from({ length: 5 }, (_, i) => new THREE.Vector3((i / 4 - 0.5) * 0.34, (rnd() - 0.5) * 0.07, (rnd() - 0.5) * 0.09))
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 12, 0.0058, 5)
}

export function nutChunk(seed: number) {
  const g = new THREE.IcosahedronGeometry(0.05, 2)
  const p = g.attributes.position as THREE.BufferAttribute
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i) * 20, y = p.getY(i) * 20, z = p.getZ(i) * 20
    const k = 1 + 0.22 * Math.sin(x * 2.1 + seed) * Math.cos(y * 2.7 + seed * 1.7) + 0.14 * Math.sin(z * 3.3 - seed)
    p.setXYZ(i, p.getX(i) * k * 1.35, p.getY(i) * k * 0.8, p.getZ(i) * k)
  }
  g.computeVertexNormals()
  return g
}

/** Кофейное зерно: эллипсоид с плоской стороной и S-образной бороздкой. */
export function beanGeometry() {
  const g = new THREE.SphereGeometry(1, 56, 40)
  const p = g.attributes.position as THREE.BufferAttribute
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i) * 0.68, y = p.getY(i) * 0.96, z = p.getZ(i)
    z = z > 0 ? z * 0.24 : z * 0.52
    const front = smoothstep(0.02, 0.16, z)
    const groove = Math.exp(-Math.pow((x + 0.05 * Math.sin(y * 4.5)) / 0.065, 2))
    z -= front * groove * 0.17
    // выпуклые «щёки» по бокам от борозды
    z += front * 0.05 * Math.exp(-Math.pow((Math.abs(x) - 0.24) / 0.16, 2))
    p.setXYZ(i, x, y, z)
  }
  g.computeVertexNormals()
  return g
}

export function standGeometry() {
  const pts = [
    v2(0.0001, -0.92), v2(0.72, -0.92), v2(0.78, -0.9), v2(0.76, -0.86), v2(0.5, -0.8), v2(0.26, -0.68), v2(0.19, -0.5),
    v2(0.18, -0.34), v2(0.24, -0.2), v2(0.5, -0.12), v2(1.4, -0.1), v2(1.86, -0.085), v2(1.92, -0.05), v2(1.915, 0.0), v2(1.88, 0.02), v2(1.84, -0.005), v2(1.78, -0.02), v2(0.0001, -0.02),
  ]
  const curve = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(p.x, p.y, 0)), false, 'centripetal')
  return new THREE.LatheGeometry(curve.getPoints(130).map((p) => v2(Math.max(0.0001, p.x), p.y)), 128)
}

function smoothstep(a: number, b: number, x: number) {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}
export { smoothstep }
