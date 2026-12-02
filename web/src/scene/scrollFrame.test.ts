import { describe, expect, it } from 'vitest'
import { dwell, resumeIndex, worksFrame } from './scrollFrame'

describe('dwell', () => {
  it('is the identity when there is no dwell', () => {
    expect(dwell(0.3, 0)).toBe(0.3)
  })

  it('holds at both ends and passes the midpoint', () => {
    expect(dwell(0.1, 0.35)).toBe(0)
    expect(dwell(0.9, 0.35)).toBe(1)
    expect(dwell(0.5, 0.35)).toBeCloseTo(0.5)
  })

  it('never leaves 0…1 and never decreases', () => {
    let prev = -Infinity
    for (let t = 0; t <= 1; t += 0.01) {
      const v = dwell(t, 0.35)
      expect(v).toBeGreaterThanOrEqual(prev)
      expect(v).toBeGreaterThanOrEqual(0)
      expect(v).toBeLessThanOrEqual(1)
      prev = v
    }
  })
})

describe('resumeIndex', () => {
  // Entries at document y = 1000, 2000, 3000; viewport 800 tall; reference line at 30%.
  const tops = [1000, 2000, 3000]
  const at = (scrollY: number) => resumeIndex(tops, scrollY, 800, 0.3, 0)

  it('starts at -1 at the top of the page', () => {
    expect(at(0)).toBe(-1)
  })

  it('reaches entry k exactly when its top crosses the reference line', () => {
    expect(at(1000 - 240)).toBeCloseTo(0)
    expect(at(2000 - 240)).toBeCloseTo(1)
    expect(at(3000 - 240)).toBeCloseTo(2)
  })

  it('interpolates between entries and clamps past the last one', () => {
    expect(at(1500 - 240)).toBeCloseTo(0.5)
    expect(at(9000)).toBe(2)
  })

  it('handles an empty timeline', () => {
    expect(resumeIndex([], 500, 800, 0.3, 0)).toBe(-1)
  })
})

describe('worksFrame', () => {
  const base = {
    viewportH: 800,
    viewportW: 1400,
    galleryHeight: 800 + 3000,
    resumeFrames: 250,
    entranceFrames: 50,
    totalFrames: 350,
  }

  it('is null while the gallery is below the viewport', () => {
    expect(worksFrame({ ...base, rectTop: 800 })).toBeNull()
  })

  it('plays the entrance as the gallery slides up', () => {
    expect(worksFrame({ ...base, rectTop: 400 })).toBeCloseTo(275)
    expect(worksFrame({ ...base, rectTop: 0 })).toBeCloseTo(300)
  })

  it('plays the rest over the first viewport-width of pan, then holds the last frame', () => {
    expect(worksFrame({ ...base, rectTop: -700 })).toBeCloseTo(325)
    expect(worksFrame({ ...base, rectTop: -1400 })).toBeCloseTo(350)
    expect(worksFrame({ ...base, rectTop: -2900 })).toBeCloseTo(350)
  })
})
