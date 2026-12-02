import { useEffect, useMemo } from 'react'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'
import { FOCUS_POINTS, FRAMES_PER_NODE } from '../data/focusPoints'
import { assetUrl } from '../data/assets'
import { buildStickers } from './stickers'
import { applyHeadTurn, createHeadTurnDepthMaterial, headTurnUniformsForMesh, type HeadTurnUniforms } from './headTurn'

export const MODEL_URL = assetUrl('models/me.glb')
export const FPS = 24
/** Relief from the albedo; higher reads as more detail but turns skin grainy past ~1. */
const FIGURE_BUMP = 0.6
useGLTF.preload(MODEL_URL)

export interface FigureRig {
  model: THREE.Object3D
  glbCam: THREE.PerspectiveCamera | null
  /** focus-0 (hero), one per résumé entry, focus-works. Missing anchors are null. */
  start: THREE.Object3D | null
  points: (THREE.Object3D | null)[]
  works: THREE.Object3D | null
  head: HeadTurnUniforms | null
  /** Neck pivot in model space (metres), for aiming the head. */
  headAim: THREE.Vector3 | null
  totalFrames: number
  mixer: THREE.AnimationMixer
  /** One paused action per clip; the scene scrubs them by setting time each frame. */
  actions: THREE.AnimationAction[]
}

/**
 * Loads me.glb and finds everything the scene drives by name: the glTF camera, the focus-*
 * anchors, the `neck` pivot (enables head-turn on the `figure` mesh) and the animation clips.
 */
export function useFigureRig(): FigureRig {
  const { scene, animations } = useGLTF(MODEL_URL)

  const rig = useMemo(() => {
    const model = scene.clone(true)
    let glbCam: THREE.PerspectiveCamera | null = null
    let start: THREE.Object3D | null = null
    let works: THREE.Object3D | null = null
    let neck: THREE.Object3D | null = null
    let figure: THREE.Mesh | null = null
    const byName: Record<string, THREE.Object3D> = {}
    model.traverse((o: any) => {
      if (o.isMesh) {
        o.castShadow = true
        o.receiveShadow = true
        if (o.name === 'figure') figure = o
      }
      if (o.isCamera) glbCam = o
      if (o.name === 'focus-0' || o.name === 'focus-start') start = o
      if (o.name === 'focus-works') works = o
      if (o.name === 'neck') neck = o
      byName[o.name] = o
    })
    const points = FOCUS_POINTS.map((n) => byName[n] || null)

    let head: HeadTurnUniforms | null = null
    let headAim: THREE.Vector3 | null = null
    if (figure && neck) {
      // The material is cloned so the patched shader never leaks into the cached glTF.
      const mesh = figure as THREE.Mesh
      mesh.material = (mesh.material as THREE.Material).clone()
      // Sharper texture at the grazing angles of the close-up shots.
      const mat = mesh.material as THREE.MeshStandardMaterial
      if (mat.map) {
        mat.map.anisotropy = 8
        // Albedo as a faint bump map: brows, beard and fabric folds catch the key light.
        mat.bumpMap = mat.map
        mat.bumpScale = FIGURE_BUMP
      }
      headAim = (neck as THREE.Object3D).position.clone()
      head = headTurnUniformsForMesh(mesh, headAim)
      applyHeadTurn(mesh.material as THREE.Material, head)
      mesh.customDepthMaterial = createHeadTurnDepthMaterial(head)
      for (const sticker of buildStickers(mesh, headAim, head)) model.add(sticker)
    }

    const camClip = animations.find((c) => c.name === 'CameraAction')
    const longest = animations.reduce<THREE.AnimationClip | null>(
      (a, b) => (!a || b.duration > a.duration ? b : a),
      null,
    )
    const clip = camClip || longest
    const totalFrames = clip ? Math.round(clip.duration * FPS) : (FOCUS_POINTS.length + 2) * FRAMES_PER_NODE

    const mixer = new THREE.AnimationMixer(model)
    const actions = animations.map((c) => {
      const action = mixer.clipAction(c)
      action.play()
      action.paused = true
      return action
    })

    return {
      model,
      glbCam,
      start: start ?? points[0],
      points,
      works: works ?? points[points.length - 1],
      head,
      headAim,
      totalFrames,
      mixer,
      actions,
    }
  }, [scene, animations])

  useEffect(() => () => {
    rig.mixer.stopAllAction()
  }, [rig])

  return rig
}

/** Scrubs every clip to `frame`; clips shorter than that hold their last frame. */
export function scrubTo(rig: FigureRig, frame: number): void {
  const t = frame / FPS
  for (const action of rig.actions) action.time = Math.min(t, action.getClip().duration)
  rig.mixer.update(0)
}
