// Camera path for the scroll-driven scene, authored as orbit "shots" around the figure.
//
// The site scrubs a glTF animation called `CameraAction` with scroll (see src/scene/Scene.tsx):
//   frame 0            hero
//   frame 50·k         résumé entry k (k = 1…M)
//   last frame         works gallery
// Shots are keyed on those frames; in between, every orbit parameter is interpolated with a
// Catmull-Rom spline so the camera arcs around the figure instead of cutting straight lines.

import * as THREE from 'three'

export type Vec3 = [number, number, number]

export interface Shot {
  frame: number
  /** Degrees around the figure. 0 = front (+Z), positive swings toward +X (viewer's right). */
  azimuth: number
  /** Degrees above the target's horizontal plane. */
  elevation: number
  /** Metres from the target. */
  distance: number
  /** Point the shot is about; also where depth of field focuses. */
  target: Vec3
  /** Where the target sits on screen, in NDC (-1…1). [-0.3, 0] = left of centre. */
  screen: [number, number]
}

export interface CameraSample {
  frame: number
  position: Vec3
  quaternion: [number, number, number, number]
}

export const FPS = 24

function catmullRom(p0: number, p1: number, p2: number, p3: number, t: number): number {
  const t2 = t * t
  const t3 = t2 * t
  return 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3)
}

/** Flattens a shot into the scalar channels that get interpolated. */
function channels(s: Shot): number[] {
  return [s.azimuth, s.elevation, s.distance, ...s.target, ...s.screen]
}

/** Interpolated shot parameters at any frame (clamped to the first/last shot). */
export function shotAt(shots: Shot[], frame: number): Shot {
  if (shots.length === 0) throw new Error('camera path needs at least one shot')
  const sorted = [...shots].sort((a, b) => a.frame - b.frame)
  if (frame <= sorted[0].frame) return sorted[0]
  const last = sorted[sorted.length - 1]
  if (frame >= last.frame) return last
  const i = sorted.findIndex((s, k) => k + 1 < sorted.length && frame <= sorted[k + 1].frame)
  const a = sorted[i]
  const b = sorted[i + 1]
  const before = sorted[Math.max(0, i - 1)]
  const after = sorted[Math.min(sorted.length - 1, i + 2)]
  const t = (frame - a.frame) / (b.frame - a.frame)
  const [c0, c1, c2, c3] = [before, a, b, after].map(channels)
  const v = c1.map((_, k) => catmullRom(c0[k], c1[k], c2[k], c3[k], t))
  return {
    frame,
    azimuth: v[0],
    elevation: v[1],
    distance: v[2],
    target: [v[3], v[4], v[5]],
    screen: [v[6], v[7]],
  }
}

/** World position of the camera for a shot. */
export function shotPosition(s: Shot): THREE.Vector3 {
  const az = THREE.MathUtils.degToRad(s.azimuth)
  const el = THREE.MathUtils.degToRad(s.elevation)
  const [tx, ty, tz] = s.target
  return new THREE.Vector3(
    tx + s.distance * Math.cos(el) * Math.sin(az),
    ty + s.distance * Math.sin(el),
    tz + s.distance * Math.cos(el) * Math.cos(az),
  )
}

/**
 * Camera orientation that places `target` at `screen` (NDC) for a vertical FOV and aspect.
 * Rotating the view by atan(ndc · tan(halfFov)) about the camera's own axes moves a point that
 * sat at the centre to that NDC position, which is exact for points on the optical axis.
 */
export function shotQuaternion(s: Shot, fovDeg: number, aspect: number): THREE.Quaternion {
  const eye = shotPosition(s)
  const look = new THREE.Matrix4().lookAt(eye, new THREE.Vector3(...s.target), new THREE.Vector3(0, 1, 0))
  const base = new THREE.Quaternion().setFromRotationMatrix(look)
  const halfV = THREE.MathUtils.degToRad(fovDeg) / 2
  const halfH = Math.atan(Math.tan(halfV) * aspect)
  // Turning the camera right moves the subject left on screen, hence the sign flips.
  const yaw = Math.atan(-s.screen[0] * Math.tan(halfH)) * -1
  const pitch = Math.atan(-s.screen[1] * Math.tan(halfV)) * -1
  const offset = new THREE.Quaternion().setFromEuler(new THREE.Euler(-pitch, yaw, 0, 'YXZ'))
  return base.multiply(offset)
}

/** Samples the whole path every `step` frames, keeping quaternions sign-continuous for slerp. */
export function samplePath(shots: Shot[], fovDeg: number, aspect: number, step = 2): CameraSample[] {
  const last = Math.max(...shots.map((s) => s.frame))
  const out: CameraSample[] = []
  let prev: THREE.Quaternion | null = null
  for (let f = 0; f <= last; f += step) {
    const s = shotAt(shots, f)
    const q = shotQuaternion(s, fovDeg, aspect)
    if (prev && prev.dot(q) < 0) q.set(-q.x, -q.y, -q.z, -q.w)
    prev = q
    const p = shotPosition(s)
    out.push({ frame: f, position: [p.x, p.y, p.z], quaternion: [q.x, q.y, q.z, q.w] })
  }
  if (out[out.length - 1].frame !== last) {
    const s = shotAt(shots, last)
    const q = shotQuaternion(s, fovDeg, aspect)
    if (prev && prev.dot(q) < 0) q.set(-q.x, -q.y, -q.z, -q.w)
    const p = shotPosition(s)
    out.push({ frame: last, position: [p.x, p.y, p.z], quaternion: [q.x, q.y, q.z, q.w] })
  }
  return out
}
