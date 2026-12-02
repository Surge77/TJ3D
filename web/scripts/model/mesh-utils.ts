// Pure mesh helpers for the model build. No I/O, so they are unit-tested directly.

export interface Bounds {
  min: [number, number, number]
  max: [number, number, number]
}

export function bounds(positions: ArrayLike<number>): Bounds {
  const min: [number, number, number] = [Infinity, Infinity, Infinity]
  const max: [number, number, number] = [-Infinity, -Infinity, -Infinity]
  for (let i = 0; i < positions.length; i += 3) {
    for (let k = 0; k < 3; k++) {
      const v = positions[i + k]
      if (v < min[k]) min[k] = v
      if (v > max[k]) max[k] = v
    }
  }
  return { min, max }
}

/**
 * Scale + offset that puts the mesh base at y = 0, centres it on x/z and makes it `height` tall.
 * Applied as p' = (p + offset) * scale.
 */
export function normalizeTransform(b: Bounds, height: number): { offset: [number, number, number]; scale: number } {
  const scale = height / (b.max[1] - b.min[1])
  const offset: [number, number, number] = [
    -(b.min[0] + b.max[0]) / 2,
    -b.min[1],
    -(b.min[2] + b.max[2]) / 2,
  ]
  return { offset, scale }
}

/**
 * Smooth vertex normals that ignore UV seams: faces are accumulated per *position* (quantised),
 * so vertices split only because their UVs differ still get one shared normal. AI-generated
 * meshes ship without normals and are full of UV seams, which otherwise show as hard creases.
 */
export function smoothNormalsByPosition(
  positions: ArrayLike<number>,
  indices: ArrayLike<number>,
  precision = 1e-5,
): Float32Array<ArrayBuffer> {
  const vertexCount = positions.length / 3
  const keyOf = (v: number) =>
    `${Math.round(positions[v * 3] / precision)},${Math.round(positions[v * 3 + 1] / precision)},${Math.round(positions[v * 3 + 2] / precision)}`
  const groupOf = new Int32Array(vertexCount)
  const groups = new Map<string, number>()
  for (let v = 0; v < vertexCount; v++) {
    const key = keyOf(v)
    let g = groups.get(key)
    if (g === undefined) {
      g = groups.size
      groups.set(key, g)
    }
    groupOf[v] = g
  }
  const acc = new Float64Array(groups.size * 3)
  for (let i = 0; i < indices.length; i += 3) {
    const a = indices[i]
    const b = indices[i + 1]
    const c = indices[i + 2]
    const ax = positions[a * 3], ay = positions[a * 3 + 1], az = positions[a * 3 + 2]
    const e1x = positions[b * 3] - ax, e1y = positions[b * 3 + 1] - ay, e1z = positions[b * 3 + 2] - az
    const e2x = positions[c * 3] - ax, e2y = positions[c * 3 + 1] - ay, e2z = positions[c * 3 + 2] - az
    // Unnormalised cross product: area-weighted face normal.
    const nx = e1y * e2z - e1z * e2y
    const ny = e1z * e2x - e1x * e2z
    const nz = e1x * e2y - e1y * e2x
    for (const v of [a, b, c]) {
      const g = groupOf[v] * 3
      acc[g] += nx
      acc[g + 1] += ny
      acc[g + 2] += nz
    }
  }
  const out = new Float32Array(vertexCount * 3)
  for (let v = 0; v < vertexCount; v++) {
    const g = groupOf[v] * 3
    const len = Math.hypot(acc[g], acc[g + 1], acc[g + 2]) || 1
    out[v * 3] = acc[g] / len
    out[v * 3 + 1] = acc[g + 1] / len
    out[v * 3 + 2] = acc[g + 2] / len
  }
  return out
}

/**
 * Height of the neck: the narrowest horizontal slice (by x-extent) within a height band.
 * Used as the pivot for the head-follows-cursor deformation.
 */
export function neckHeight(positions: ArrayLike<number>, fromY: number, toY: number, slices = 40): number {
  const minX = new Array(slices).fill(Infinity)
  const maxX = new Array(slices).fill(-Infinity)
  const step = (toY - fromY) / slices
  for (let i = 0; i < positions.length; i += 3) {
    const y = positions[i + 1]
    if (y < fromY || y >= toY) continue
    const s = Math.min(slices - 1, Math.floor((y - fromY) / step))
    const x = positions[i]
    if (x < minX[s]) minX[s] = x
    if (x > maxX[s]) maxX[s] = x
  }
  let best = -1
  let bestWidth = Infinity
  for (let s = 0; s < slices; s++) {
    const w = maxX[s] - minX[s]
    if (Number.isFinite(w) && w < bestWidth) {
      bestWidth = w
      best = s
    }
  }
  if (best < 0) throw new Error('no vertices in neck search band')
  return fromY + (best + 0.5) * step
}
