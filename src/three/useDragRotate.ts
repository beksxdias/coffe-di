import { useEffect, useRef, type RefObject } from 'react'

export interface Spin { yaw: number; pitch: number; vy: number; vp: number; dragging: boolean; idle: number }

/**
 * Вращение перетаскиванием с инерцией. На сенсорных экранах горизонтальный жест крутит торт,
 * вертикальный остаётся прокруткой страницы (touch-action: pan-y на элементе).
 */
export function useDragRotate(el: RefObject<HTMLElement | null>, opts: { enabled?: () => boolean; onFirst?: () => void } = {}) {
  const spin = useRef<Spin>({ yaw: 0, pitch: 0, vy: 0, vp: 0, dragging: false, idle: 0 })
  const optsRef = useRef(opts)
  optsRef.current = opts
  useEffect(() => {
    const node = el.current
    if (!node) return
    const s = spin.current
    let lx = 0, ly = 0, id = -1
    const down = (e: PointerEvent) => {
      if (e.button !== 0 || optsRef.current.enabled?.() === false) return
      id = e.pointerId; lx = e.clientX; ly = e.clientY
      s.dragging = true
      node.setPointerCapture(id)
      node.classList.add('is-dragging')
      optsRef.current.onFirst?.()
    }
    const move = (e: PointerEvent) => {
      if (!s.dragging || e.pointerId !== id) return
      const k = e.pointerType === 'touch' ? 0.0095 : 0.0065
      const dx = (e.clientX - lx) * k, dy = (e.clientY - ly) * k * 0.6
      lx = e.clientX; ly = e.clientY
      s.yaw += dx; s.vy = dx
      s.pitch += dy; s.vp = dy
      s.idle = 0
    }
    const up = (e: PointerEvent) => {
      if (e.pointerId !== id) return
      s.dragging = false; id = -1
      node.classList.remove('is-dragging')
    }
    const key = (e: KeyboardEvent) => {
      const map: Record<string, [number, number]> = { ArrowLeft: [-0.05, 0], ArrowRight: [0.05, 0] }
      const m = map[e.key]
      if (!m) return
      e.preventDefault()
      s.vy += m[0]; s.idle = 0
    }
    node.addEventListener('pointerdown', down)
    node.addEventListener('pointermove', move)
    node.addEventListener('pointerup', up)
    node.addEventListener('pointercancel', up)
    node.addEventListener('keydown', key)
    return () => {
      node.removeEventListener('pointerdown', down)
      node.removeEventListener('pointermove', move)
      node.removeEventListener('pointerup', up)
      node.removeEventListener('pointercancel', up)
      node.removeEventListener('keydown', key)
    }
  }, [el])
  return spin
}

export function stepSpin(s: Spin, dt: number, autoSpeed = 0.12, limit: [number, number] = [-0.3, 0.65]) {
  s.idle += dt
  if (!s.dragging) {
    s.yaw += s.vy; s.pitch += s.vp
    const f = Math.exp(-dt * 3.6)
    s.vy *= f; s.vp *= f
    const settle = Math.min(1, Math.max(0, (s.idle - 1.2) / 2))
    s.yaw += autoSpeed * dt * settle
    s.pitch *= Math.exp(-dt * 0.8 * settle)
  }
  s.pitch = Math.min(limit[1], Math.max(limit[0], s.pitch))
}
