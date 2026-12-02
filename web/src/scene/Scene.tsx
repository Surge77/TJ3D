import { Suspense, useRef } from 'react'
import * as THREE from 'three'
import { FRAMES_PER_NODE } from '../data/focusPoints'
import Background from './Background'
import Figure, { RESUME_FRAMES } from './Figure'
import Lights from './Lights'
import Plinth from './Plinth'
import PostFX from './PostFX'

// Scene root: gradient backdrop, lights, the figure on its plinth, post-processing.
// The camera itself is animated by me.glb's CameraAction clip, scrubbed by scroll (Figure.tsx).
export default function Scene() {
  const focusRef = useRef(new THREE.Vector3(0, 0.45, 0))
  const frameRef = useRef(0)
  return (
    <>
      <Background />
      <Suspense fallback={null}>
        <Lights />
        <Figure focusRef={focusRef} frameRef={frameRef} />
        <Plinth />
      </Suspense>
      <PostFX focusRef={focusRef} frameRef={frameRef} resumeFrames={RESUME_FRAMES} framesPerNode={FRAMES_PER_NODE} />
    </>
  )
}
