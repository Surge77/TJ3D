// Timeline focus anchors: names of the `focus-*` empties in me.glb, one per résumé entry, in order.
// This is the single source of truth for the number of résumé entries / camera stops: Scene.tsx,
// Resume.tsx and the model build (scripts/model) all read it. To add or remove an entry, change
// this list, the entries in src/data/resume.ts and the shots in scripts/model/shots.ts, then run
// `npm run build:model`.
//
// CameraAction frame convention:
//   frame 0              hero (anchor `focus-0`)
//   frame 50·k           résumé entry k (k = 1…M, anchor FOCUS_POINTS[k-1])
//   last frame           works gallery (anchor `focus-works`)
export const FOCUS_POINTS = ['focus-1', 'focus-2', 'focus-3', 'focus-4', 'focus-5'] as const

/** Frames between résumé nodes in the camera clip (node k sits at frame k·FRAMES_PER_NODE). */
export const FRAMES_PER_NODE = 50
