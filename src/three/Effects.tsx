import { EffectComposer, N8AO, ToneMapping } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'
import { getQuality } from './quality'

/** Мягкие контактные тени между слоями. Только на производительных устройствах. */
export function Effects() {
  if (!getQuality().ao) return null
  return (
    <EffectComposer multisampling={4} enableNormalPass={false}>
      <N8AO aoRadius={0.45} distanceFalloff={0.6} intensity={1.7} quality="medium" halfRes color="#2a0f05" />
      <ToneMapping mode={ToneMappingMode.NEUTRAL} />
    </EffectComposer>
  )
}
