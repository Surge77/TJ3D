import { useRef, type MutableRefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import { EffectComposer, Bloom, DepthOfField, SMAA } from '@react-three/postprocessing'
import * as THREE from 'three'

// Post-processing, in this order: DepthOfField → Bloom → SMAA (order changes compositing).
// Depth of field follows the scroll-driven focus point every frame. On the hero and the last
// résumé node it is soft and wide; on the nodes in between it tightens and blurs harder.
const POST = {
  bloomIntensity: 0.45,
  bloomThreshold: 0.85,
  wideBokeh: 5.5,
  wideRange: 1.2,
  tightBokeh: 8.5,
  tightRange: 0.14,
}

export default function PostFX({
  focusRef,
  frameRef,
  resumeFrames,
  framesPerNode,
}: {
  focusRef: MutableRefObject<THREE.Vector3>
  frameRef: MutableRefObject<number>
  resumeFrames: number
  framesPerNode: number
}) {
  const dofRef = useRef<any>(null)
  useFrame(() => {
    const e = dofRef.current
    if (!e) return
    e.target?.copy(focusRef.current)
    const f = frameRef.current
    const wStart = 1 - THREE.MathUtils.smoothstep(f, 0, framesPerNode - 2)
    const wEnd = THREE.MathUtils.smoothstep(f, resumeFrames - framesPerNode, resumeFrames)
    const w = Math.max(wStart, wEnd)
    e.bokehScale = THREE.MathUtils.lerp(POST.tightBokeh, POST.wideBokeh, w)
    if (e.cocMaterial) e.cocMaterial.focusRange = THREE.MathUtils.lerp(POST.tightRange, POST.wideRange, w)
  })

  return (
    <EffectComposer multisampling={0} stencilBuffer={false} depthBuffer>
      <DepthOfField
        ref={dofRef}
        target={[0, 0.45, 0]}
        worldFocusRange={POST.tightRange}
        bokehScale={POST.tightBokeh}
        height={480}
      />
      <Bloom
        mipmapBlur
        intensity={POST.bloomIntensity}
        luminanceThreshold={POST.bloomThreshold}
        luminanceSmoothing={0.3}
      />
      <SMAA />
    </EffectComposer>
  )
}
