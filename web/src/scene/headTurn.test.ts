import * as THREE from 'three'
import { describe, expect, it } from 'vitest'
import { applyHeadTurn, createHeadTurnDepthMaterial, createHeadTurnUniforms, headTurnUniformsForMesh, headWeight } from './headTurn'

describe('headWeight', () => {
  it('is 0 below the neck band, 1 above it, and 0.5 at the pivot', () => {
    expect(headWeight(0.1, 0.215, 0.04)).toBe(0)
    expect(headWeight(0.4, 0.215, 0.04)).toBe(1)
    expect(headWeight(0.215, 0.215, 0.04)).toBeCloseTo(0.5)
  })
})

describe('applyHeadTurn', () => {
  it('injects the rotation into both the normal and the position chunks', () => {
    const material = new THREE.MeshStandardMaterial()
    const uniforms = createHeadTurnUniforms(new THREE.Vector3(0, 0.215, 0))
    applyHeadTurn(material, uniforms)
    const shader = {
      uniforms: {} as Record<string, unknown>,
      vertexShader: 'void main() {\n#include <beginnormal_vertex>\n#include <begin_vertex>\n}',
      fragmentShader: '',
    }
    material.onBeforeCompile(shader as any, undefined as any)
    expect(shader.uniforms.uHeadYaw).toBe(uniforms.uHeadYaw)
    expect(shader.vertexShader).toContain('objectNormal = headRotation(position) * objectNormal;')
    expect(shader.vertexShader).toContain('transformed = uHeadPivot + headRotation(position) * (transformed - uHeadPivot);')
  })

  it('patches positions even when the shader has no normal chunk (shadow depth pass)', () => {
    const depth = createHeadTurnDepthMaterial(createHeadTurnUniforms(new THREE.Vector3()))
    const shader = { uniforms: {}, vertexShader: 'void main() {\n#include <begin_vertex>\n}', fragmentShader: '' }
    depth.onBeforeCompile(shader as any, undefined as any)
    expect(shader.vertexShader).toContain('transformed = uHeadPivot + headRotation(position)')
    expect(shader.vertexShader).not.toContain('objectNormal')
  })

  it('copies the pivot instead of aliasing it', () => {
    const pivot = new THREE.Vector3(0, 0.2, 0)
    const uniforms = createHeadTurnUniforms(pivot)
    pivot.y = 9
    expect(uniforms.uHeadPivot.value.y).toBe(0.2)
  })
})

describe('headTurnUniformsForMesh', () => {
  it('converts the pivot and blend into a quantized mesh space', () => {
    // meshopt-style dequantization transform: local [-1, 1] → metres via scale 0.31, offset +0.31.
    const mesh = new THREE.Object3D()
    mesh.position.set(0, 0.31, 0)
    mesh.scale.setScalar(0.31)
    const u = headTurnUniformsForMesh(mesh, new THREE.Vector3(0, 0.215, -0.01), 0.04)
    expect(u.uHeadPivot.value.y).toBeCloseTo((0.215 - 0.31) / 0.31)
    expect(u.uHeadPivot.value.z).toBeCloseTo(-0.01 / 0.31)
    expect(u.uHeadBlend.value).toBeCloseTo(0.04 / 0.31)
  })

  it('is the identity for an untransformed mesh', () => {
    const u = headTurnUniformsForMesh(new THREE.Object3D(), new THREE.Vector3(0, 0.2, 0), 0.05)
    expect(u.uHeadPivot.value.y).toBeCloseTo(0.2)
    expect(u.uHeadBlend.value).toBeCloseTo(0.05)
  })
})
