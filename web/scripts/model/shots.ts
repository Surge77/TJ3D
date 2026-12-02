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

// Landmarks measured off the hero render (plinth top y=0, hair top y=FIGURE_HEIGHT).
const EYES: Vec3 = [0, 0.388, 0.12]
const MOUTH: Vec3 = [0, 0.29, 0.14]
const JAW: Vec3 = [0.05, 0.25, 0.1]
const CHEST: Vec3 = [0, 0.1, 0.12]
/** Head-turn pivot: just below the chin, at the centre of the neck. */
export const NECK: Vec3 = [0, 0.215, -0.01]

/** One shot per résumé entry, in order. Length must equal FOCUS_POINTS.length. */
const NODE_SHOTS: Omit<Shot, 'frame'>[] = [
  // 1 · education: three-quarter from the right, figure on the left third
  { azimuth: 30, elevation: 5, distance: 1.6, target: EYES, screen: [-0.38, 0.15] },
  // 2 · first internship: low angle from the left
  { azimuth: -28, elevation: -6, distance: 1.5, target: MOUTH, screen: [-0.36, 0.1] },
  // 3 · building in public: high side angle along the jaw and headphones
  { azimuth: 50, elevation: 14, distance: 1.35, target: JAW, screen: [-0.34, 0.05] },
  // 4 · current role: close-up from the right (the AI texture has a crease on the figure's right
  // cheek that shows in close-ups from the left)
  { azimuth: 14, elevation: 1, distance: 1.05, target: EYES, screen: [-0.36, 0.05] },
  // 5 · now: settle back, slightly wider
  { azimuth: 22, elevation: 4, distance: 1.9, target: EYES, screen: [-0.34, 0.15] },
]

const HERO: Omit<Shot, 'frame'> = { azimuth: 0, elevation: 4, distance: 2.1, target: EYES, screen: [0, 0.26] }

const WORKS_ENTER: Omit<Shot, 'frame'> = {
  azimuth: 6,
  elevation: 10,
  distance: 2.6,
  target: CHEST,
  screen: [0.25, 0.2],
}
const WORKS_END: Omit<Shot, 'frame'> = {
  azimuth: 20,
  elevation: 12,
  distance: 2.8,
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
