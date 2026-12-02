import { useEffect, useRef, type MutableRefObject } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { FOCUS_POINTS, FRAMES_PER_NODE } from '../data/focusPoints'
import { resumeIndex, worksFrame } from './scrollFrame'
import { scrubTo, useFigureRig } from './useFigureRig'

const M = FOCUS_POINTS.length
export const RESUME_FRAMES = M * FRAMES_PER_NODE
/** Frames of the works entrance (gallery sliding up to cover the screen). */
const WORKS_ENTRANCE = 50
/** An entry "arrives" when its top crosses this fraction of the viewport height. */
const NODE_LINE = 0.3

// Tunables. damping: per-second remainder of the camera's lag (smaller = snappier).
// dwell: share of each scroll segment the camera holds still at a stop.
// parallax: degrees the camera orbits the focus point with the mouse.
// mobilePullback / mobileTimelineShift: phones pull the camera back and slide the figure left
// so the full-width résumé text doesn't sit on the face.
const CAM = {
  damping: 0.1,
  dwell: 0.35,
  parallax: 3,
  parallaxEase: 0.1,
  mobilePullback: 1.25,
  mobileTimelineShift: 0.12,
}

// Head-follows-cursor: the head turns toward a point on the cursor's view ray, clamped.
// Asymmetric yaw: turning toward screen-right exposes a crease in the AI texture's right cheek.
const HEAD = { minYaw: -18, maxYaw: 8, maxPitch: 8, ease: 0.06 }

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches === true
const isTouchOrNarrow = () =>
  typeof window !== 'undefined' &&
  (window.matchMedia?.('(pointer: coarse)').matches === true || window.innerWidth <= 640)

export default function Figure({
  focusRef,
  frameRef,
}: {
  focusRef: MutableRefObject<THREE.Vector3>
  frameRef: MutableRefObject<number>
}) {
  const rig = useFigureRig()
  const get = useThree((s) => s.get)

  const mouse = useRef({ x: 0, y: 0, moved: false })
  const smouse = useRef({ x: 0, y: 0 })
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      mouse.current.x = (e.clientX / window.innerWidth) * 2 - 1
      mouse.current.y = -((e.clientY / window.innerHeight) * 2 - 1)
      mouse.current.moved = true
    }
    window.addEventListener('mousemove', onMove)
    return () => window.removeEventListener('mousemove', onMove)
  }, [])

  const mobile = useRef(isTouchOrNarrow())
  const calm = useRef(prefersReducedMotion())
  const anchorEls = useRef<(Element | null)[] | null>(null)
  const galleryEl = useRef<HTMLElement | null>(null)
  const frameSmooth = useRef(0)
  const v = useRef({
    a: new THREE.Vector3(),
    b: new THREE.Vector3(),
    camPos: new THREE.Vector3(),
    camQuat: new THREE.Quaternion(),
    camScl: new THREE.Vector3(),
    paraQuat: new THREE.Quaternion(),
    paraEuler: new THREE.Euler(0, 0, 0, 'YXZ'),
    offset: new THREE.Vector3(),
    ray: new THREE.Vector3(),
    pivot: new THREE.Vector3(),
  })

  useFrame((_, dt) => {
    const t = v.current
    const lag = 1 - Math.pow(CAM.damping, dt)

    // 1) Scroll → target frame (résumé nodes, then the works segment).
    if (!anchorEls.current) anchorEls.current = FOCUS_POINTS.map((n) => document.querySelector(`[data-point="${n}"]`))
    const els = anchorEls.current
    let s = THREE.MathUtils.clamp(frameSmooth.current / FRAMES_PER_NODE - 1, -1, M - 1)
    if (els.every(Boolean)) {
      const tops = els.map((el) => el!.getBoundingClientRect().top + window.scrollY)
      s = resumeIndex(tops, window.scrollY, window.innerHeight, NODE_LINE, CAM.dwell)
    }
    let frameTarget = THREE.MathUtils.clamp((s + 1) * FRAMES_PER_NODE, 0, RESUME_FRAMES)
    if (!galleryEl.current) galleryEl.current = document.querySelector('.wk-gallery')
    if (galleryEl.current) {
      const wf = worksFrame({
        rectTop: galleryEl.current.getBoundingClientRect().top,
        viewportH: window.innerHeight,
        viewportW: window.innerWidth,
        galleryHeight: galleryEl.current.offsetHeight,
        resumeFrames: RESUME_FRAMES,
        entranceFrames: WORKS_ENTRANCE,
        totalFrames: rig.totalFrames,
      })
      if (wf !== null) frameTarget = wf
    }
    // Smoothing fades out across the works entrance so the pinned pan tracks the hand 1:1.
    const smoothOff = THREE.MathUtils.smoothstep(frameTarget, RESUME_FRAMES, RESUME_FRAMES + WORKS_ENTRANCE)
    frameSmooth.current += (frameTarget - frameSmooth.current) * THREE.MathUtils.lerp(lag, 1, smoothOff)
    const frame = frameSmooth.current
    scrubTo(rig, frame)
    frameRef.current = frame

    // 2) Focus point: interpolate between the anchors around the current frame.
    const idx = THREE.MathUtils.clamp(frame / FRAMES_PER_NODE - 1, -1, M - 1)
    const worksBlend = THREE.MathUtils.clamp((frame - RESUME_FRAMES) / WORKS_ENTRANCE, 0, 1)
    if (idx < 0 && rig.start && rig.points[0]) {
      rig.start.getWorldPosition(t.a)
      rig.points[0].getWorldPosition(t.b)
      focusRef.current.lerpVectors(t.a, t.b, idx + 1)
    } else {
      const iA = Math.floor(idx)
      const iB = Math.min(iA + 1, M - 1)
      if (rig.points[iA] && rig.points[iB]) {
        rig.points[iA]!.getWorldPosition(t.a)
        rig.points[iB]!.getWorldPosition(t.b)
        focusRef.current.lerpVectors(t.a, t.b, idx - iA)
      }
    }
    if (worksBlend > 0 && rig.works) {
      rig.works.getWorldPosition(t.b)
      focusRef.current.lerp(t.b, worksBlend)
    }

    // 3) Copy the glTF camera onto the render camera, orbiting the focus point with the mouse.
    const camera = get().camera as THREE.PerspectiveCamera
    if (rig.glbCam && camera.isPerspectiveCamera) {
      rig.glbCam.updateWorldMatrix(true, false)
      rig.glbCam.matrixWorld.decompose(t.camPos, t.camQuat, t.camScl)
      const ease = 1 - Math.pow(CAM.parallaxEase, dt)
      const target = calm.current ? { x: 0, y: 0 } : mouse.current
      smouse.current.x += (target.x - smouse.current.x) * ease
      smouse.current.y += (target.y - smouse.current.y) * ease
      const ax = THREE.MathUtils.degToRad(CAM.parallax)
      t.paraEuler.set(-smouse.current.y * ax, -smouse.current.x * ax, 0)
      t.paraQuat.setFromEuler(t.paraEuler)
      t.offset.copy(t.camPos).sub(focusRef.current).applyQuaternion(t.paraQuat)
      if (mobile.current) t.offset.multiplyScalar(CAM.mobilePullback)
      camera.position.copy(focusRef.current).add(t.offset)
      camera.quaternion.multiplyQuaternions(t.paraQuat, t.camQuat)
      if (mobile.current && CAM.mobileTimelineShift !== 0) {
        const w = THREE.MathUtils.smoothstep(idx, -0.8, 0.3) * (1 - smoothOff)
        if (w > 0) camera.translateX(-camera.position.distanceTo(focusRef.current) * CAM.mobileTimelineShift * w)
      }
      if (camera.fov !== rig.glbCam.fov) {
        camera.fov = rig.glbCam.fov
        camera.updateProjectionMatrix()
      }
    }

    // 4) Head turns toward a point on the cursor's view ray (desktop, motion allowed).
    const head = rig.head
    if (!head) return
    let yaw = 0
    let pitch = 0
    if (!mobile.current && !calm.current && mouse.current.moved) {
      t.pivot.copy(head.uHeadPivot.value).setY(head.uHeadPivot.value.y + 0.12)
      rig.model.localToWorld(t.pivot)
      t.ray.set(mouse.current.x, mouse.current.y, 0.5).unproject(camera).sub(camera.position).normalize()
      t.ray.multiplyScalar(camera.position.distanceTo(t.pivot) * 0.5).add(camera.position).sub(t.pivot)
      yaw = Math.atan2(t.ray.x, t.ray.z)
      pitch = -Math.atan2(t.ray.y, Math.hypot(t.ray.x, t.ray.z))
      yaw = THREE.MathUtils.clamp(yaw, THREE.MathUtils.degToRad(HEAD.minYaw), THREE.MathUtils.degToRad(HEAD.maxYaw))
      pitch = THREE.MathUtils.clamp(pitch, -THREE.MathUtils.degToRad(HEAD.maxPitch), THREE.MathUtils.degToRad(HEAD.maxPitch))
    }
    const k = 1 - Math.pow(HEAD.ease, dt)
    head.uHeadYaw.value += (yaw - head.uHeadYaw.value) * k
    head.uHeadPitch.value += (pitch - head.uHeadPitch.value) * k
  })

  return <primitive object={rig.model} />
}
