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

/**
 * Uniforms for a mesh whose vertices may be stored in a different space than the scene.
 * meshopt compression quantizes positions and moves the scale/offset onto the mesh node, so the
 * shader's `position` is in that local space: the pivot and blend width (given in the model's
 * metres) must be converted, or the bend lands in the wrong place (e.g. across the eyes).
 */
export function headTurnUniformsForMesh(mesh: THREE.Object3D, pivot: THREE.Vector3, blend = 0.04): HeadTurnUniforms {
  mesh.updateWorldMatrix(true, false)
  const local = mesh.worldToLocal(pivot.clone())
  const scale = mesh.getWorldScale(new THREE.Vector3()).y
  return createHeadTurnUniforms(local, blend / scale)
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

/**
 * Patches a material's vertex shader with the head turn. Each chunk calls headRotation itself
 * because some shaders (MeshDepthMaterial, used for shadows) only include the normal chunk when
 * a displacement map is set, so the position chunk must not depend on it.
 */
export function applyHeadTurn(material: THREE.Material, uniforms: HeadTurnUniforms): void {
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms)
    shader.vertexShader = HEADER + shader.vertexShader
      .replace(
        '#include <beginnormal_vertex>',
        '#include <beginnormal_vertex>\nobjectNormal = headRotation(position) * objectNormal;',
      )
      .replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\ntransformed = uHeadPivot + headRotation(position) * (transformed - uHeadPivot);',
      )
  }
  material.customProgramCacheKey = () => 'head-turn'
  material.needsUpdate = true
}

/** Depth material for shadow maps with the same deformation, so shadows follow the head. */
export function createHeadTurnDepthMaterial(uniforms: HeadTurnUniforms): THREE.MeshDepthMaterial {
  const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide })
  applyHeadTurn(depth, uniforms)
  return depth
}
