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

const LEFT_CHEEK: Vec3 = [0.055, 0.34, 0.13]
const RIGHT_CHEEK: Vec3 = [-0.055, 0.34, 0.13]
const FOREHEAD: Vec3 = [0, 0.45, 0.12]
const HEAD_SIDE: Vec3 = [0, 0.38, 0.02]
/** Head-turn pivot: just below the chin, at the centre of the neck. */
export const NECK: Vec3 = [0, 0.215, -0.01]

/** One shot per résumé entry, in order. Length must equal FOCUS_POINTS.length. */
// Like the original: résumé stops are tight close-ups that fill the left of the frame, each on a
// different part of the face (and its stickers), with heavy depth of field.
const NODE_SHOTS: Omit<Shot, 'frame'>[] = [
  // 1 · education: three-quarter from the right on the left cheek
  { azimuth: 34, elevation: 4, distance: 0.74, target: LEFT_CHEEK, screen: [-0.32, 0.05] },
  // 2 · first internship: low angle across the face from the left
  { azimuth: -26, elevation: -8, distance: 0.72, target: RIGHT_CHEEK, screen: [-0.3, 0.1] },
  // 3 · building in public: high angle on the forehead
  { azimuth: 18, elevation: 16, distance: 0.7, target: FOREHEAD, screen: [-0.3, 0.0] },
  // 4 · current role: frontal, very close on the eyes
  { azimuth: -6, elevation: 2, distance: 0.68, target: EYES, screen: [-0.3, 0.0] },
  // 5 · now: pull back to head and shoulders
  { azimuth: 24, elevation: 3, distance: 1.05, target: EYES, screen: [-0.34, 0.1] },
]

// Hero: the bust fills the frame, head near the top, chest leaving the bottom (as the original).
const HERO: Omit<Shot, 'frame'> = { azimuth: 0, elevation: 2, distance: 1.45, target: EYES, screen: [0, 0.16] }

// Works: swing round to the profile, figure on the left, while the gallery slides in.
const WORKS_ENTER: Omit<Shot, 'frame'> = { azimuth: 62, elevation: 4, distance: 1.25, target: HEAD_SIDE, screen: [-0.35, 0.1] }
const WORKS_END: Omit<Shot, 'frame'> = { azimuth: 78, elevation: 6, distance: 1.4, target: HEAD_SIDE, screen: [-0.4, 0.1] }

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
