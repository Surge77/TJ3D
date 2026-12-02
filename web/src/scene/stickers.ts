// Projects the sticker art onto the figure as decals. Each sticker is aimed from the head centre
// (yaw/pitch); a ray from outside finds the skin there, and a DecalGeometry box oriented along
// the surface normal clips the mesh into a conforming patch.

import * as THREE from 'three'
import { DecalGeometry } from 'three/examples/jsm/geometries/DecalGeometry.js'
import { applyHeadTurn, type HeadTurnUniforms } from './headTurn'
import { drawSticker, STICKER_CANVAS_SIZE, STICKERS, type StickerPlacement } from './stickerArt'

/** Head centre in model space (metres), the point stickers are aimed from. */
export const HEAD_CENTRE = new THREE.Vector3(0, 0.37, 0.01)

/** Unit direction from the head centre for a sticker's yaw/pitch (degrees). */
export function stickerDirection(yawDeg: number, pitchDeg: number): THREE.Vector3 {
  const yaw = THREE.MathUtils.degToRad(yawDeg)
  const pitch = THREE.MathUtils.degToRad(pitchDeg)
  return new THREE.Vector3(Math.cos(pitch) * Math.sin(yaw), Math.sin(pitch), Math.cos(pitch) * Math.cos(yaw))
}

function stickerTexture(s: StickerPlacement): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = STICKER_CANVAS_SIZE
  drawSticker(canvas.getContext('2d')!, s.art)
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

/**
 * Builds one decal mesh per sticker, in model space. `head` is the figure's head-turn uniforms;
 * the decals get the same rotation (pivot in model metres) so they stay stuck when it turns.
 */
export function buildStickers(figure: THREE.Mesh, neck: THREE.Vector3, head: HeadTurnUniforms | null): THREE.Mesh[] {
  figure.updateWorldMatrix(true, false)
  const raycaster = new THREE.Raycaster()
  const aim = new THREE.Object3D()
  const decalHead: HeadTurnUniforms | null = head && {
    uHeadPivot: { value: neck.clone() },
    uHeadYaw: head.uHeadYaw,
    uHeadPitch: head.uHeadPitch,
    uHeadBlend: { value: 0.04 },
  }
  const out: THREE.Mesh[] = []
  for (const s of STICKERS) {
    const dir = stickerDirection(s.yaw, s.pitch)
    raycaster.set(HEAD_CENTRE.clone().addScaledVector(dir, 0.6), dir.clone().negate())
    const hit = raycaster.intersectObject(figure, false)[0]
    if (!hit?.face) continue
    const normal = hit.face.normal.clone().transformDirection(figure.matrixWorld)
    if (normal.dot(dir) < 0) normal.negate() // double-sided mesh: use the outward side
    aim.position.copy(hit.point)
    aim.lookAt(hit.point.clone().add(normal))
    aim.rotateZ(THREE.MathUtils.degToRad(s.roll))
    const size = new THREE.Vector3(s.size, s.size, 0.06)
    const geometry = new DecalGeometry(figure, hit.point, aim.rotation, size)
    const material = new THREE.MeshStandardMaterial({
      map: stickerTexture(s),
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -4,
      roughness: 0.42,
      metalness: 0,
    })
    if (decalHead) applyHeadTurn(material, decalHead)
    const mesh = new THREE.Mesh(geometry, material)
    mesh.name = `sticker-${s.art.id}`
    mesh.renderOrder = 2
    out.push(mesh)
  }
  return out
}
