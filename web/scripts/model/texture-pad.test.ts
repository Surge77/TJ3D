import { describe, expect, it } from 'vitest'
import { padTexture, uvCoverage } from './texture-pad.ts'

describe('uvCoverage', () => {
  it('marks the texels under a UV triangle and leaves the rest empty', () => {
    // Triangle covering the left-bottom half of an 8x8 texture.
    const mask = uvCoverage([0, 0, 0, 1, 1, 1], [0, 1, 2], 8, 8)
    expect(mask[7 * 8 + 0]).toBe(1) // bottom-left
    expect(mask[0 * 8 + 7]).toBe(0) // top-right
  })
})

describe('padTexture', () => {
  it('grows an island outward by one texel per pass with its own colour', () => {
    const w = 5
    const rgb = new Uint8Array(w * w * 3)
    const mask = new Uint8Array(w * w)
    const c = 2 * w + 2
    rgb.set([200, 100, 50], c * 3)
    mask[c] = 1
    padTexture(rgb, mask, w, w, 1)
    expect([...rgb.slice((c + 1) * 3, (c + 1) * 3 + 3)]).toEqual([200, 100, 50])
    expect(mask[c + 1]).toBe(1)
    expect(mask[c + 2]).toBe(0) // two texels away: needs a second pass
    padTexture(rgb, mask, w, w, 1)
    expect(mask[c + 2]).toBe(1)
  })

  it('never changes covered texels', () => {
    const rgb = new Uint8Array([10, 20, 30, 0, 0, 0])
    const mask = new Uint8Array([1, 0])
    padTexture(rgb, mask, 2, 1, 4)
    expect([...rgb.slice(0, 3)]).toEqual([10, 20, 30])
    expect([...rgb.slice(3)]).toEqual([10, 20, 30])
  })
})
