// Scroll position → camera-clip frame. Pure functions so the mapping is unit-tested.
//
// Résumé: a continuous index s runs from -1 (top of page) through 0…M-1 (entry k on the reference
// line). Frames: s → (s + 1) · FRAMES_PER_NODE. Works: once the gallery enters the viewport the
// frame runs on through the entrance and the first horizontal pan to the clip's last frame.

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))
const smoothstep01 = (x: number) => x * x * (3 - 2 * x)

/**
 * Holds still near both ends of a segment and eases through the middle, so the camera settles on
 * each résumé stop for a stretch of scrolling. `d` is the held fraction at each end (0…0.49).
 */
export function dwell(t: number, d: number): number {
  const dd = clamp(d, 0, 0.49)
  if (dd <= 0) return t
  if (t < dd) return 0
  if (t > 1 - dd) return 1
  return smoothstep01((t - dd) / (1 - 2 * dd))
}

/**
 * Continuous résumé index from the document-space tops of the entries. The reference line sits at
 * `nodeLine` (fraction of viewport height from the top); an entry is "reached" when its top
 * crosses that line.
 */
export function resumeIndex(
  tops: number[],
  scrollY: number,
  viewportH: number,
  nodeLine: number,
  d: number,
): number {
  const m = tops.length
  if (m === 0) return -1
  const refLine = scrollY + viewportH * nodeLine
  if (refLine <= tops[0]) {
    const heroScroll = Math.max(1, tops[0] - viewportH * nodeLine)
    return -1 + dwell(clamp(scrollY / heroScroll, 0, 1), d)
  }
  for (let i = 0; i < m - 1; i++) {
    if (refLine <= tops[i + 1]) {
      const t = (refLine - tops[i]) / Math.max(1, tops[i + 1] - tops[i])
      return i + dwell(t, d)
    }
  }
  return m - 1
}

export interface WorksFrameInput {
  /** Gallery element's top relative to the viewport. */
  rectTop: number
  viewportH: number
  viewportW: number
  galleryHeight: number
  resumeFrames: number
  entranceFrames: number
  totalFrames: number
}

/**
 * Frame for the works section, or null while the gallery is still below the viewport.
 * Entrance: the gallery slides from the bottom to cover the screen. Then, pinned, the first
 * 100vw of horizontal pan plays the rest of the clip; after that the last frame holds.
 */
export function worksFrame(i: WorksFrameInput): number | null {
  if (i.rectTop >= i.viewportH) return null
  const entranceEnd = Math.min(i.resumeFrames + i.entranceFrames, i.totalFrames)
  if (i.rectTop > 0) {
    const p = clamp(1 - i.rectTop / i.viewportH, 0, 1)
    return i.resumeFrames + (entranceEnd - i.resumeFrames) * p
  }
  const range = Math.max(0, i.galleryHeight - i.viewportH)
  const scrolled = clamp(-i.rectTop, 0, range)
  const p = clamp(scrolled / i.viewportW, 0, 1)
  return entranceEnd + (i.totalFrames - entranceEnd) * p
}
