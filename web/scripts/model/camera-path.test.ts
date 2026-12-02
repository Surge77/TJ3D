import * as THREE from 'three'
import { describe, expect, it } from 'vitest'
import { samplePath, shotAt, shotPosition, shotQuaternion, type Shot } from './camera-path.ts'
import { buildShots, FRAMES_PER_NODE, WORKS_FRAMES } from './shots.ts'

const shot = (frame: number, over: Partial<Shot> = {}): Shot => ({
  frame,
  azimuth: 0,
  elevation: 0,
  distance: 2,
  target: [0, 0, 0],
  screen: [0, 0],
  ...over,
})

/** Where `point` lands on screen (NDC) for a camera at `s`. */
function project(s: Shot, fov: number, aspect: number, point: THREE.Vector3): THREE.Vector3 {
  const cam = new THREE.PerspectiveCamera(fov, aspect, 0.01, 100)
  cam.position.copy(shotPosition(s))
  cam.quaternion.copy(shotQuaternion(s, fov, aspect))
  cam.updateMatrixWorld()
  return point.clone().project(cam)
}

describe('shotAt', () => {
  const shots = [shot(0, { azimuth: 0 }), shot(50, { azimuth: 40 }), shot(100, { azimuth: -20 })]

  it('hits every keyframe exactly', () => {
    expect(shotAt(shots, 50).azimuth).toBe(40)
    expect(shotAt(shots, 100).azimuth).toBe(-20)
  })

  it('clamps outside the keyed range', () => {
    expect(shotAt(shots, -10).azimuth).toBe(0)
    expect(shotAt(shots, 500).azimuth).toBe(-20)
  })

  it('interpolates smoothly between keys', () => {
    const mid = shotAt(shots, 25).azimuth
    expect(mid).toBeGreaterThan(0)
    expect(mid).toBeLessThan(40)
  })
})

describe('shotPosition', () => {
  it('places azimuth 0 in front of the target on +Z', () => {
    const p = shotPosition(shot(0, { target: [0, 1, 0] }))
    expect(p.x).toBeCloseTo(0)
    expect(p.y).toBeCloseTo(1)
    expect(p.z).toBeCloseTo(2)
  })

  it('swings positive azimuth toward +X', () => {
    expect(shotPosition(shot(0, { azimuth: 90 })).x).toBeCloseTo(2)
  })
})

describe('shotQuaternion', () => {
  it('centres the target when the screen offset is zero', () => {
    const s = shot(0, { azimuth: 35, elevation: 10, target: [0.1, 0.5, 0] })
    const ndc = project(s, 24, 16 / 9, new THREE.Vector3(0.1, 0.5, 0))
    expect(ndc.x).toBeCloseTo(0, 5)
    expect(ndc.y).toBeCloseTo(0, 5)
  })

  it('puts the target at the requested screen offset', () => {
    const s = shot(0, { azimuth: -30, elevation: 5, screen: [-0.38, 0.12] })
    const ndc = project(s, 24, 16 / 9, new THREE.Vector3(0, 0, 0))
    expect(ndc.x).toBeCloseTo(-0.38, 2)
    expect(ndc.y).toBeCloseTo(0.12, 2)
  })
})

describe('samplePath', () => {
  const shots = buildShots(5)

  it('covers frame 0 through the last shot', () => {
    const samples = samplePath(shots, 24, 16 / 9)
    expect(samples[0].frame).toBe(0)
    expect(samples[samples.length - 1].frame).toBe(5 * FRAMES_PER_NODE + WORKS_FRAMES)
  })

  it('keeps consecutive quaternions in the same hemisphere so slerp takes the short way', () => {
    const samples = samplePath(shots, 24, 16 / 9)
    for (let i = 1; i < samples.length; i++) {
      const a = samples[i - 1].quaternion
      const b = samples[i].quaternion
      expect(a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]).toBeGreaterThan(0)
    }
  })
})

describe('buildShots', () => {
  it('keys the hero, every résumé node and the works segment', () => {
    expect(buildShots(5).map((s) => s.frame)).toEqual([0, 50, 100, 150, 200, 250, 300, 350])
  })

  it('refuses a node count that does not match the authored shots', () => {
    expect(() => buildShots(4)).toThrow(/FOCUS_POINTS/)
  })
})
