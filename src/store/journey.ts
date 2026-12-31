import { create } from 'zustand'
import type { LayerId } from '../data/layers'

/** Прогресс прокрутки живёт вне React, чтобы не вызывать рендеры каждый кадр. */
export const journey = { p: 0, visible: true }

/** Границы глав внутри закреплённой сцены (доля прокрутки). */
export const chapters = { layers: [0.1, 0.66], top: [0.7, 0.83], beans: [0.86, 1] } as const

interface S { exploded: boolean; layer: number; chapter: 'hero' | 'layers' | 'top' | 'beans'; hover: LayerId | null; touched: boolean; sceneReady: boolean }
export const useJourney = create<S>(() => ({ exploded: false, layer: 0, chapter: 'hero', hover: null, touched: false, sceneReady: false }))
