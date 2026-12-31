import type { Selection } from '../data/types'
import { useBuilderLayers } from './builderLayers'
import CakeViewer from './CakeViewer'

export default function BuilderCake({ sel, exploded }: { sel: Selection; exploded: boolean }) {
  const layers = useBuilderLayers(sel)
  return <CakeViewer exploded={exploded} layers={layers} scale={{ '1': 0.84, '2': 0.98, '3': 1.12 }[sel.size[0]] ?? 1} label="Ваш торт в 3D. Вращайте мышью, пальцем или стрелками." />
}
