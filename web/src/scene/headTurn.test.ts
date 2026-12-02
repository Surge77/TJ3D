import * as THREE from 'three'
import { describe, expect, it } from 'vitest'
import { applyHeadTurn, createHeadTurnUniforms, headWeight } from './headTurn'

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
    expect(shader.vertexShader).toContain('mat3 headR = headRotation(position);')
    expect(shader.vertexShader).toContain('objectNormal = headR * objectNormal;')
    expect(shader.vertexShader).toContain('transformed = uHeadPivot + headR * (transformed - uHeadPivot);')
    // headR is declared before it is used for positions.
    expect(shader.vertexShader.indexOf('mat3 headR')).toBeLessThan(shader.vertexShader.indexOf('transformed = uHeadPivot'))
  })

  it('copies the pivot instead of aliasing it', () => {
    const pivot = new THREE.Vector3(0, 0.2, 0)
    const uniforms = createHeadTurnUniforms(pivot)
    pivot.y = 9
    expect(uniforms.uHeadPivot.value.y).toBe(0.2)
  })
})
