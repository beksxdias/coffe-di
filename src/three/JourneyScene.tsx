import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useRef, useState, type RefObject } from 'react'
import * as THREE from 'three'
import { cakeLayers, type LayerId } from '../data/layers'
import { chapters, journey, useJourney } from '../store/journey'
import { Beans } from './Beans'
import { CakeRig, CAKE_H, newRigState, stack, type RigState } from './CakeRig'
import { Effects } from './Effects'
import { getQuality } from './quality'
import { StudioLight } from './StudioLight'
import { Warmup } from './Warmup'
import { stepSpin, type Spin } from './useDragRotate'

interface Pose { pos: THREE.Vector3; tgt: THREE.Vector3; /** сдвиг кадра в долях экрана */ sx: number; sy: number }
const pose = (): Pose => ({ pos: new THREE.Vector3(), tgt: new THREE.Vector3(), sx: 0, sy: 0 })
const ss = (a: number, b: number, x: number) => THREE.MathUtils.smoothstep(x, a, b)
const BEANS_Y = -11

function setPose(o: Pose, az: number, el: number, dist: number, y: number, sx: number, sy: number) {
  o.tgt.set(0, y, 0)
  o.pos.set(Math.sin(az) * Math.cos(el) * dist, y + Math.sin(el) * dist, Math.cos(az) * Math.cos(el) * dist)
  o.sx = sx; o.sy = sy
  return o
}
function mix(o: Pose, a: Pose, b: Pose, t: number) {
  o.pos.lerpVectors(a.pos, b.pos, t); o.tgt.lerpVectors(a.tgt, b.tgt, t)
  o.sx = a.sx + (b.sx - a.sx) * t; o.sy = a.sy + (b.sy - a.sy) * t
  return o
}

/** Режиссура камеры: герой → облёт слоёв → вид сверху → погружение в зёрна. */
function Director({ rig, spin, cake, labels }: { rig: RefObject<RigState>; spin: RefObject<Spin>; cake: RefObject<THREE.Group | null>; labels: RefObject<Record<string, HTMLElement | null>> }) {
  const { camera, size } = useThree()
  const st = useRef({ hero: pose(), a: pose(), b: pose(), top: pose(), beans: pose(), out: pose(), cur: pose(), open: 0, init: false })
  const v = useRef(new THREE.Vector3())

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05)
    const s = st.current, p = journey.p
    const { exploded, layer, chapter, hover } = useJourney.getState()
    const cam = camera as THREE.PerspectiveCamera
    const aspect = size.width / size.height
    const tall = aspect < 0.8
    // на узком экране отодвигаемся, чтобы торт помещался по ширине
    const fit = Math.max(1, (tall ? 0.98 : 1.32) / aspect)

    rig.current.explode = exploded ? 1 : 0
    rig.current.active = chapter === 'layers' ? cakeLayers[layer].id : hover
    s.open = THREE.MathUtils.damp(s.open, exploded ? 1 : 0, 2.6, dt)

    // герой
    const o = s.open
    setPose(s.hero, 0, 0.2 - 0.02 * o, (tall ? 9.6 : 10.8) * fit * (1 + o * (tall ? 0.32 : 0.62)), 0.55 + o * 2.0, 0, tall ? 0.1 - 0.06 * o : 0.015)

    // слои
    const [l0, l1] = chapters.layers
    const n = cakeLayers.length
    const f = THREE.MathUtils.clamp(((p - l0) / (l1 - l0)) * n - 0.5, 0, n - 1)
    const i = Math.floor(f), t = ss(0.18, 0.82, f - i)
    const at = (k: number, out: Pose) => {
      const id = cakeLayers[Math.min(n - 1, k)].id
      const h = stack.find((x) => x.id === id)!.h
      const el = [0.42, 0.2, 0.3, 0.36, 0.24][Math.min(n - 1, k)]
      return setPose(out, (k % 2 ? 1 : -1) * 0.32, el, (tall ? 7.4 : 7.2) * fit, rig.current.y[id] + h / 2 + (k === 0 ? 0.15 : 0), tall ? 0 : 0.2, tall ? -0.2 : 0)
    }
    at(i, s.a); at(i + 1, s.b)
    mix(s.out, s.a, s.b, t)
    mix(s.out, s.hero, s.out, ss(0.035, l0 + 0.035, p))

    // вид сверху и погружение
    setPose(s.top, 0.25, 0.92, 9 * fit, CAKE_H * 0.5, tall ? 0 : 0.2, tall ? -0.2 : 0)
    mix(s.out, s.out, s.top, ss(l1 - 0.01, chapters.top[0] + 0.03, p))
    const dive = ss(chapters.top[1] - 0.01, 1, p)
    s.beans.tgt.set(0, BEANS_Y, -4)
    s.beans.pos.set(0, BEANS_Y + 0.4, 8.5 - 5 * ss(chapters.beans[0] + 0.02, 1, p))
    s.beans.sx = 0; s.beans.sy = 0
    mix(s.out, s.out, s.beans, ss(0, 0.62, dive))

    const c = s.cur
    if (!s.init) { mix(c, s.out, s.out, 0); s.init = true }
    const k = 1 - Math.exp(-dt * 5.5)
    c.pos.lerp(s.out.pos, k); c.tgt.lerp(s.out.tgt, k)
    c.sx += (s.out.sx - c.sx) * k; c.sy += (s.out.sy - c.sy) * k
    cam.position.copy(c.pos)
    cam.lookAt(c.tgt)
    cam.setViewOffset(size.width, size.height, -c.sx * size.width, -c.sy * size.height, size.width, size.height)

    stepSpin(spin.current, dt, chapter === 'hero' ? 0.16 : 0.08)
    if (cake.current) {
      cake.current.rotation.y = spin.current.yaw
      cake.current.rotation.x = spin.current.pitch * 0.55
      cake.current.visible = dive < 0.75
    }

    // подписи слоёв в разобранном виде
    const showLabels = chapter === 'hero' && o > 0.35
    cam.updateMatrixWorld()
    for (const l of stack) {
      const el = labels.current[l.id]
      if (!el) continue
      const edge = tall ? 0 : 1.62
      v.current.set(edge, rig.current.y[l.id] + (tall && l.id === 'decor' ? -0.12 : l.h / 2), tall ? 1.5 : 0).project(cam)
      el.style.transform = `translate3d(${((v.current.x + 1) / 2) * size.width}px, ${((1 - v.current.y) / 2) * size.height}px, 0)`
      el.style.opacity = showLabels ? String(ss(0.45, 0.95, o)) : '0'
      el.style.visibility = showLabels ? 'visible' : 'hidden'
    }
  })
  return null
}

function ReadySignal() {
  const n = useRef(0)
  useFrame(() => { if (++n.current === 3) useJourney.setState({ sceneReady: true }) })
  return null
}

export default function JourneyScene({ spin, labels, onPick }: { spin: RefObject<Spin>; labels: RefObject<Record<string, HTMLElement | null>>; onPick: (id: LayerId) => void }) {
  const q = getQuality()
  const rig = useRef<RigState>(newRigState())
  const cake = useRef<THREE.Group>(null)
  const [live, setLive] = useState(true)
  const [warm, setWarm] = useState(false)
  const wrap = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setLive(e.isIntersecting), { rootMargin: '10%' })
    io.observe(wrap.current!)
    return () => io.disconnect()
  }, [])
  return (
    <div ref={wrap} className="canvas-fill">
      <Canvas
        shadows={{ type: THREE.PCFSoftShadowMap }} dpr={q.dpr} frameloop={live && warm ? 'always' : 'never'}
        gl={{ antialias: !q.ao, alpha: true, powerPreference: 'high-performance', toneMapping: THREE.NeutralToneMapping }}
        camera={{ fov: 26, near: 0.5, far: 60, position: [0, 2.6, 11] }}
      >
        <StudioLight />
        <group ref={cake}><CakeRig rig={rig} onPick={onPick} /></group>
        <Beans y={BEANS_Y} visible={() => journey.p > 0.78} />
        <Director rig={rig} spin={spin} cake={cake} labels={labels} />
        <Effects />
        <Warmup onReady={() => setWarm(true)} />
        <ReadySignal />
      </Canvas>
    </div>
  )
}
