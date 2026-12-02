// Taubin (λ|μ) smoothing for the AI-generated figure: removes the voxel-grid lumpiness TRELLIS
// leaves on skin, hair and fabric without shrinking the mesh the way plain Laplacian smoothing
// does. Works on welded positions, so UV seams neither tear nor block the smoothing.

import { positionGroups } from './mesh-utils.ts'

export interface TaubinOptions {
  iterations: number
  /** Positive shrink step. */
  lambda: number
  /** Negative inflate step; |mu| slightly larger than lambda keeps the volume. */
  mu: number
}

export const DEFAULT_TAUBIN: TaubinOptions = { iterations: 12, lambda: 0.5, mu: -0.53 }

/** Unique neighbour lists per welded position, from the triangle edges. */
function neighbours(indices: ArrayLike<number>, groupOf: Int32Array, count: number): Int32Array[] {
  const sets: Set<number>[] = Array.from({ length: count }, () => new Set<number>())
  for (let i = 0; i < indices.length; i += 3) {
    const a = groupOf[indices[i]]
    const b = groupOf[indices[i + 1]]
    const c = groupOf[indices[i + 2]]
    sets[a].add(b).add(c)
    sets[b].add(a).add(c)
    sets[c].add(a).add(b)
  }
  return sets.map((s, g) => {
    s.delete(g) // degenerate triangles can make a position its own neighbour
    return Int32Array.from(s)
  })
}

/**
 * Returns smoothed positions (same layout as the input). Vertices split by UV seams move
 * together. `weight(x, y, z)` in [0, 1] scales the step per position (1 = full smoothing),
 * e.g. to spare the eyes.
 */
export function taubinSmooth(
  positions: ArrayLike<number>,
  indices: ArrayLike<number>,
  opts: TaubinOptions = DEFAULT_TAUBIN,
  weight: (x: number, y: number, z: number) => number = () => 1,
): Float32Array<ArrayBuffer> {
  const vertexCount = positions.length / 3
  const { groupOf, count } = positionGroups(positions)
  let p: Float64Array<ArrayBuffer> = new Float64Array(count * 3)
  for (let v = 0; v < vertexCount; v++) {
    const g = groupOf[v] * 3
    p[g] = positions[v * 3]
    p[g + 1] = positions[v * 3 + 1]
    p[g + 2] = positions[v * 3 + 2]
  }
  const adj = neighbours(indices, groupOf, count)
  const w = new Float64Array(count)
  for (let g = 0; g < count; g++) w[g] = weight(p[g * 3], p[g * 3 + 1], p[g * 3 + 2])

  const step = (src: Float64Array<ArrayBuffer>, factor: number): Float64Array<ArrayBuffer> => {
    const dst = new Float64Array(src.length)
    for (let g = 0; g < count; g++) {
      const n = adj[g]
      const k = factor * w[g]
      for (let c = 0; c < 3; c++) {
        const cur = src[g * 3 + c]
        if (n.length === 0 || k === 0) {
          dst[g * 3 + c] = cur
          continue
        }
        let sum = 0
        for (let j = 0; j < n.length; j++) sum += src[n[j] * 3 + c]
        dst[g * 3 + c] = cur + k * (sum / n.length - cur)
      }
    }
    return dst
  }
  for (let i = 0; i < opts.iterations; i++) p = step(step(p, opts.lambda), opts.mu)

  const out = new Float32Array(vertexCount * 3)
  for (let v = 0; v < vertexCount; v++) {
    const g = groupOf[v] * 3
    out[v * 3] = p[g]
    out[v * 3 + 1] = p[g + 1]
    out[v * 3 + 2] = p[g + 2]
  }
  return out
}
