import { useThree } from '@react-three/fiber'
import { useEffect } from 'react'
import * as THREE from 'three'
import { getQuality } from './quality'

/** Компилирует шейдеры параллельно до первого кадра, чтобы страница не замирала. */
export function Warmup({ onReady }: { onReady: () => void }) {
  const { gl, scene, camera } = useThree()
  useEffect(() => {
    let alive = true
    const done = () => { if (alive) { alive = false; onReady() } }
    gl.debug.checkShaderErrors = import.meta.env.DEV
    // с постобработкой сцена рисуется в буфер, и варианты шейдеров другие
    const target = getQuality().ao ? new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType }) : null
    const prev = gl.getRenderTarget()
    gl.setRenderTarget(target)
    gl.compileAsync(scene, camera).then(done, done)
    gl.setRenderTarget(prev)
    const limit = setTimeout(done, 4000)
    return () => { alive = false; clearTimeout(limit); target?.dispose() }
  }, [gl, scene, camera]) // eslint-disable-line react-hooks/exhaustive-deps
  return null
}
