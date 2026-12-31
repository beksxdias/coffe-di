export interface Quality {
  mobile: boolean
  dpr: [number, number]
  strands: number
  crumbs: number
  beans: number
  segments: number
  dripSegments: number
  shadowMap: number
  ao: boolean
}

let q: Quality | null = null
export function getQuality(): Quality {
  if (q) return q
  const mobile = matchMedia('(pointer: coarse)').matches || innerWidth < 820
  const weak = (navigator.hardwareConcurrency ?? 8) <= 4
  q = mobile || weak
    ? { mobile: true, dpr: [1, 1.6], strands: 1500, crumbs: 110, beans: 70, segments: 112, dripSegments: 340, shadowMap: 1024, ao: false }
    : { mobile: false, dpr: [1, 1.8], strands: 4200, crumbs: 210, beans: 150, segments: 176, dripSegments: 640, shadowMap: 2048, ao: true }
  return q
}

export function hasWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!c.getContext('webgl2')
  } catch {
    return false
  }
}
