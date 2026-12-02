// Head-follows-cursor without a rig: the figure is one mesh, so the turn is done in the vertex
// shader. Vertices above the neck pivot rotate about it; a smoothstep band around the neck blends
// the rotation in, so the hood and collar bend instead of tearing.

import * as THREE from 'three'

export interface HeadTurnUniforms {
  uHeadPivot: { value: THREE.Vector3 }
  uHeadYaw: { value: number }
  uHeadPitch: { value: number }
  uHeadBlend: { value: number }
}

/** Same weight the shader uses: 0 below the neck band, 1 above it. */
export function headWeight(y: number, neckY: number, blend: number): number {
  const t = Math.min(1, Math.max(0, (y - (neckY - blend)) / (2 * blend)))
  return t * t * (3 - 2 * t)
}

export function createHeadTurnUniforms(pivot: THREE.Vector3, blend = 0.04): HeadTurnUniforms {
  return {
    uHeadPivot: { value: pivot.clone() },
    uHeadYaw: { value: 0 },
    uHeadPitch: { value: 0 },
    uHeadBlend: { value: blend },
  }
}

const HEADER = /* glsl */ `
uniform vec3 uHeadPivot;
uniform float uHeadYaw;
uniform float uHeadPitch;
uniform float uHeadBlend;
mat3 headRotation(vec3 p) {
  float w = smoothstep(uHeadPivot.y - uHeadBlend, uHeadPivot.y + uHeadBlend, p.y);
  float y = uHeadYaw * w;
  float x = uHeadPitch * w;
  mat3 ry = mat3(cos(y), 0.0, -sin(y), 0.0, 1.0, 0.0, sin(y), 0.0, cos(y));
  mat3 rx = mat3(1.0, 0.0, 0.0, 0.0, cos(x), sin(x), 0.0, -sin(x), cos(x));
  return ry * rx;
}
`

/** Patches a standard material's vertex shader; returns the uniforms to drive per frame. */
export function applyHeadTurn(material: THREE.Material, uniforms: HeadTurnUniforms): void {
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms)
    shader.vertexShader = HEADER + shader.vertexShader
      .replace(
        '#include <beginnormal_vertex>',
        '#include <beginnormal_vertex>\nmat3 headR = headRotation(position);\nobjectNormal = headR * objectNormal;',
      )
      .replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\ntransformed = uHeadPivot + headR * (transformed - uHeadPivot);',
      )
  }
  material.customProgramCacheKey = () => 'head-turn'
  material.needsUpdate = true
}
