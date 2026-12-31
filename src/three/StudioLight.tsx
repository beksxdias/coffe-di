import { Environment, Lightformer } from '@react-three/drei'
import { getQuality } from './quality'

/** Съёмочный свет: большой софтбокс слева, контровая полоса справа, тёплое заполнение снизу. Без загрузки HDRI. */
export function StudioLight({ ambient = 1.2, shadow = true }: { ambient?: number; shadow?: boolean }) {
  const q = getQuality()
  return (
    <>
      <Environment resolution={q.mobile ? 128 : 256} frames={1} environmentIntensity={ambient}>
        <color attach="background" args={['#2b1a11']} />
        <Lightformer form="rect" intensity={5.5} color="#fffaf2" position={[-5, 4, 4]} scale={[5, 6, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={3.2} color="#ffe2bd" position={[6, 2.5, -2.5]} scale={[2, 7, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={1.7} color="#fff" position={[0, 7, 0]} rotation-x={Math.PI / 2} scale={[6, 6, 1]} />
        <Lightformer form="rect" intensity={1.5} color="#fff0de" position={[3, -1, 6]} scale={[7, 3, 1]} target={[0, 0, 0]} />
      </Environment>
      <directionalLight
        position={[-4.2, 6.5, 4.6]} intensity={2.3} color="#fff8ee" castShadow={shadow}
        shadow-mapSize={[q.shadowMap, q.shadowMap]} shadow-bias={-0.0004} shadow-normalBias={0.018} shadow-radius={6}
      >
        <orthographicCamera attach="shadow-camera" args={[-3.6, 3.6, 5.2, -2.6, 0.5, 18]} />
      </directionalLight>
      <directionalLight position={[5, 3, -5]} intensity={1.1} color="#ffcf9a" />
    </>
  )
}
