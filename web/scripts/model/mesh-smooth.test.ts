import { describe, expect, it } from 'vitest'
import { taubinSmooth } from './mesh-smooth.ts'

// A 5x5 grid in the XZ plane with one spiked vertex in the middle.
function spikedGrid(): { positions: Float32Array; indices: Uint32Array; centre: number } {
  const n = 5
  const positions: number[] = []
  for (let z = 0; z < n; z++) for (let x = 0; x < n; x++) positions.push(x, 0, z)
  const centre = 2 * n + 2
  positions[centre * 3 + 1] = 1
  const indices: number[] = []
  for (let z = 0; z < n - 1; z++)
    for (let x = 0; x < n - 1; x++) {
      const a = z * n + x
      indices.push(a, a + n, a + 1, a + 1, a + n, a + n + 1)
    }
  return { positions: new Float32Array(positions), indices: new Uint32Array(indices), centre }
}

describe('taubinSmooth', () => {
  it('flattens a spike', () => {
    const { positions, indices, centre } = spikedGrid()
    const out = taubinSmooth(positions, indices)
    expect(out[centre * 3 + 1]).toBeLessThan(0.2)
  })

  it('leaves a flat surface flat and in place', () => {
    const { positions, indices, centre } = spikedGrid()
    positions[centre * 3 + 1] = 0
    const out = taubinSmooth(positions, indices)
    for (let i = 1; i < out.length; i += 3) expect(Math.abs(out[i])).toBeLessThan(1e-9)
    expect(out[centre * 3]).toBeCloseTo(2)
  })

  it('moves vertices split by a UV seam together', () => {
    const { positions, indices, centre } = spikedGrid()
    // Duplicate the spike vertex (same position, new index) and point one triangle at it.
    const dup = positions.length / 3
    const pos2 = new Float32Array([...positions, positions[centre * 3], positions[centre * 3 + 1], positions[centre * 3 + 2]])
    const idx2 = Uint32Array.from(indices)
    idx2[idx2.indexOf(centre)] = dup
    const out = taubinSmooth(pos2, idx2)
    expect(out[dup * 3 + 1]).toBeCloseTo(out[centre * 3 + 1])
  })

  it('does not move positions whose weight is 0', () => {
    const { positions, indices, centre } = spikedGrid()
    const out = taubinSmooth(positions, indices, undefined, (_x, y) => (y > 0.5 ? 0 : 1))
    expect(out[centre * 3 + 1]).toBeCloseTo(1)
  })
})
