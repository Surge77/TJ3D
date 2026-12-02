import { describe, expect, it } from 'vitest'
import { stickerDirection } from './stickers'
import { STICKERS, stickerAspect } from './stickerArt'

describe('stickerDirection', () => {
  it('points straight ahead (+Z) at yaw 0, pitch 0', () => {
    const d = stickerDirection(0, 0)
    expect(d.x).toBeCloseTo(0)
    expect(d.y).toBeCloseTo(0)
    expect(d.z).toBeCloseTo(1)
  })

  it('swings positive yaw toward +X and positive pitch up, as a unit vector', () => {
    const d = stickerDirection(90, 0)
    expect(d.x).toBeCloseTo(1)
    expect(stickerDirection(0, 90).y).toBeCloseTo(1)
    expect(stickerDirection(28, -6).length()).toBeCloseTo(1)
  })
})

describe('STICKERS', () => {
  it('keeps every sticker on the front half of the head and has unique ids', () => {
    const ids = STICKERS.map((s) => s.art.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const s of STICKERS) {
      expect(Math.abs(s.yaw), s.art.id).toBeLessThan(90)
      expect(s.size, s.art.id).toBeGreaterThan(0)
    }
  })

  it('draws pills wider than tall and circles square', () => {
    expect(stickerAspect('pill')).toBeLessThan(1)
    expect(stickerAspect('circle')).toBe(1)
  })
})
