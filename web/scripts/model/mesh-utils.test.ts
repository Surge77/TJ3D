import { describe, expect, it } from 'vitest'
import { bounds, neckHeight, normalizeTransform, smoothNormalsByPosition } from './mesh-utils.ts'

describe('bounds', () => {
  it('finds min and max on every axis', () => {
    expect(bounds([1, -2, 3, -4, 5, 0])).toEqual({ min: [-4, -2, 0], max: [1, 5, 3] })
  })
})

describe('normalizeTransform', () => {
  it('puts the base at y=0, centres x/z and scales to the requested height', () => {
    const b = { min: [2, -1, -3] as [number, number, number], max: [4, 1, 1] as [number, number, number] }
    const { offset, scale } = normalizeTransform(b, 0.5)
    const apply = (p: number[]) => p.map((v, k) => (v + offset[k]) * scale)
    expect(apply([3, -1, -1])).toEqual([0, 0, 0]) // centre of the base
    expect(apply([3, 1, -1])[1]).toBeCloseTo(0.5) // top
  })
})

describe('smoothNormalsByPosition', () => {
  // A flat quad in the XY plane split along a UV seam: vertices 1/2 are duplicated as 3/4.
  const positions = [0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0, 0, 0, 1, 0, 1, 1, 0]
  const indices = [0, 1, 2, 3, 5, 4]

  it('gives a flat surface its face normal', () => {
    const n = smoothNormalsByPosition(positions, indices)
    for (let v = 0; v < 6; v++) {
      expect(n[v * 3]).toBeCloseTo(0)
      expect(n[v * 3 + 1]).toBeCloseTo(0)
      expect(n[v * 3 + 2]).toBeCloseTo(1)
    }
  })

  it('shares one normal across vertices split only by a seam', () => {
    // Fold the second triangle up so the two faces disagree; seam vertices must still match.
    const folded = [...positions]
    folded[17] = 1 // vertex 5 z = 1
    const n = smoothNormalsByPosition(folded, indices)
    expect([n[3], n[4], n[5]]).toEqual([n[9], n[10], n[11]]) // vertex 1 vs its duplicate 3
    expect([n[6], n[7], n[8]]).toEqual([n[12], n[13], n[14]]) // vertex 2 vs its duplicate 4
    expect(Math.hypot(n[3], n[4], n[5])).toBeCloseTo(1)
  })
})

describe('neckHeight', () => {
  it('returns the narrowest slice of an hourglass', () => {
    const pts: number[] = []
    for (let y = 0; y <= 1.0001; y += 0.01) {
      const half = 0.2 + Math.abs(y - 0.6) // narrowest at y = 0.6
      pts.push(-half, y, 0, half, y, 0)
    }
    expect(neckHeight(pts, 0.3, 0.9, 30)).toBeCloseTo(0.6, 1)
  })

  it('throws when the band is empty', () => {
    expect(() => neckHeight([0, 5, 0], 0, 1)).toThrow()
  })
})
