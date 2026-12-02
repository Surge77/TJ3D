// Texture padding (dilation) for the figure's atlas. TRELLIS packs the texture into many small
// UV islands on a black background; bilinear filtering and mipmaps blend that black into the
// island edges, which shows as dark seams and blotches (neck, hairline). Rasterising the UV
// triangles gives the used pixels; each pass then fills unused pixels next to used ones with the
// average of those neighbours, so every island gets a border of its own colour.

/** 1 for texels covered by a UV triangle (with a 1-texel conservative margin), else 0. */
export function uvCoverage(uvs: ArrayLike<number>, indices: ArrayLike<number>, w: number, h: number): Uint8Array {
  const mask = new Uint8Array(w * h)
  for (let i = 0; i < indices.length; i += 3) {
    const xs = [0, 1, 2].map((k) => uvs[indices[i + k] * 2] * w - 0.5)
    const ys = [0, 1, 2].map((k) => uvs[indices[i + k] * 2 + 1] * h - 0.5)
    const x0 = Math.max(0, Math.floor(Math.min(...xs)) - 1)
    const x1 = Math.min(w - 1, Math.ceil(Math.max(...xs)) + 1)
    const y0 = Math.max(0, Math.floor(Math.min(...ys)) - 1)
    const y1 = Math.min(h - 1, Math.ceil(Math.max(...ys)) + 1)
    const area = (xs[1] - xs[0]) * (ys[2] - ys[0]) - (xs[2] - xs[0]) * (ys[1] - ys[0])
    if (area === 0) continue
    const s = Math.sign(area)
    // Edge functions grown by ~1 texel (edge length) so thin slivers still mark their texels.
    const edge = (a: number, b: number, px: number, py: number) => {
      const ex = xs[b] - xs[a]
      const ey = ys[b] - ys[a]
      return (s * (ex * (py - ys[a]) - ey * (px - xs[a]))) / (Math.hypot(ex, ey) || 1)
    }
    for (let y = y0; y <= y1; y++)
      for (let x = x0; x <= x1; x++)
        if (edge(0, 1, x, y) >= -1 && edge(1, 2, x, y) >= -1 && edge(2, 0, x, y) >= -1) mask[y * w + x] = 1
  }
  return mask
}

/**
 * Grows the covered region `passes` texels outward, in place. `rgb` is packed 3 bytes per
 * texel; `mask` is updated to include the filled texels.
 */
export function padTexture(rgb: Uint8Array, mask: Uint8Array, w: number, h: number, passes: number): void {
  let frontier: number[] = []
  for (let p = 0; p < w * h; p++) if (!mask[p]) frontier.push(p)
  for (let pass = 0; pass < passes && frontier.length > 0; pass++) {
    const filled: number[] = []
    const rest: number[] = []
    for (const p of frontier) {
      const x = p % w
      const y = (p - x) / w
      let r = 0, g = 0, b = 0, n = 0
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx
          const ny = y + dy
          if ((dx === 0 && dy === 0) || nx < 0 || ny < 0 || nx >= w || ny >= h) continue
          const q = ny * w + nx
          if (!mask[q]) continue
          r += rgb[q * 3]
          g += rgb[q * 3 + 1]
          b += rgb[q * 3 + 2]
          n++
        }
      if (n === 0) {
        rest.push(p)
        continue
      }
      rgb[p * 3] = r / n
      rgb[p * 3 + 1] = g / n
      rgb[p * 3 + 2] = b / n
      filled.push(p)
    }
    for (const p of filled) mask[p] = 1 // after the pass, so growth is one texel per pass
    frontier = rest
  }
}
