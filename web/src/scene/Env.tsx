import { useEffect } from 'react'
import { useThree, useLoader } from '@react-three/fiber'
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js'
import * as THREE from 'three'
import { assetUrl } from '../data/assets'

// public/textures/env.hdr as image-based lighting (reflections + ambient). Not shown as background.
// The HDRI is Poly Haven's "Studio Small 09" (CC0), 1k.
export default function Env({ intensity, rotationY }: { intensity: number; rotationY: number }) {
  const scene = useThree((s) => s.scene)
  const texture = useLoader(RGBELoader, assetUrl('textures/env.hdr'))

  useEffect(() => {
    texture.mapping = THREE.EquirectangularReflectionMapping
    scene.environment = texture
    return () => {
      scene.environment = null
    }
  }, [scene, texture])

  useEffect(() => {
    scene.environmentIntensity = intensity
    scene.environmentRotation.set(0, THREE.MathUtils.degToRad(rotationY), 0)
  }, [scene, intensity, rotationY])

  return null
}
