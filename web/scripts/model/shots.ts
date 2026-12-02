// The authored camera shots. Edit these to restage the scroll film, then run `npm run build:model`.
//
// Coordinates are metres. The figure stands with its base at y = 0, centred on x/z, facing +Z.
// Frame convention (matches src/scene/Scene.tsx): 0 = hero, 50·k = résumé entry k, last = works.

import { FRAMES_PER_NODE } from '../../src/data/focusPoints.ts'
import type { Shot, Vec3 } from './camera-path.ts'

export { FRAMES_PER_NODE }

/** Bust height after normalisation (hair top to chest cut). */
export const FIGURE_HEIGHT = 0.62
/** Vertical field of view of the glTF camera, degrees. */
export const FOV = 24
/** Aspect the screen offsets are authored for (desktop 16:9). */
export const ASPECT = 16 / 9
/** Works segment after the last résumé node: gallery entrance + first horizontal pan. */
export const WORKS_FRAMES = 100

const EYES: Vec3 = [0, 0.475, 0.06]
const MOUTH: Vec3 = [0, 0.415, 0.07]
const HEADPHONES: Vec3 = [0.05, 0.33, 0.06]
const CHEST: Vec3 = [0, 0.26, 0.05]

/** One shot per résumé entry, in order. Length must equal FOCUS_POINTS.length. */
const NODE_SHOTS: Omit<Shot, 'frame'>[] = [
  // 1 · education: three-quarter from the right, figure on the left third
  { azimuth: 30, elevation: 5, distance: 1.15, target: EYES, screen: [-0.38, 0.08] },
  // 2 · first internship: low angle from the left
  { azimuth: -32, elevation: -8, distance: 1.0, target: MOUTH, screen: [-0.36, 0.12] },
  // 3 · building in public: high side angle on the headphones
  { azimuth: 52, elevation: 16, distance: 0.95, target: HEADPHONES, screen: [-0.34, 0.1] },
  // 4 · current role: tight close-up
  { azimuth: -14, elevation: 2, distance: 0.72, target: EYES, screen: [-0.36, 0.0] },
  // 5 · now: settle back, slightly wider
  { azimuth: 18, elevation: 4, distance: 1.3, target: EYES, screen: [-0.34, 0.1] },
]

const HERO: Omit<Shot, 'frame'> = { azimuth: 0, elevation: 3, distance: 1.45, target: EYES, screen: [0, 0.2] }

const WORKS_ENTER: Omit<Shot, 'frame'> = {
  azimuth: -6,
  elevation: 10,
  distance: 1.9,
  target: CHEST,
  screen: [0.25, 0.2],
}
const WORKS_END: Omit<Shot, 'frame'> = {
  azimuth: -24,
  elevation: 12,
  distance: 2.0,
  target: CHEST,
  screen: [0.3, 0.2],
}

export function buildShots(nodeCount: number): Shot[] {
  if (nodeCount !== NODE_SHOTS.length) {
    throw new Error(`shots.ts has ${NODE_SHOTS.length} résumé shots but FOCUS_POINTS has ${nodeCount}`)
  }
  const last = nodeCount * FRAMES_PER_NODE
  return [
    { frame: 0, ...HERO },
    ...NODE_SHOTS.map((s, i) => ({ frame: (i + 1) * FRAMES_PER_NODE, ...s })),
    { frame: last + WORKS_FRAMES / 2, ...WORKS_ENTER },
    { frame: last + WORKS_FRAMES, ...WORKS_END },
  ]
}
