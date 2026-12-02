import { useMemo } from 'react'
import * as THREE from 'three'

// Vertical two-colour gradient on an inside-out sphere around the camera.
// The glb camera is narrow (~24°), so only a band near the horizon is ever visible; `steep`
// stretches that band so the full top→bottom transition still shows.
const BACKGROUND = {
  top: '#b4573a',
  bottom: '#ead7c0',
  steep: 2.4,
}

export default function Background() {
  const uniforms = useMemo(
    () => ({
      uTop: { value: new THREE.Color(BACKGROUND.top) },
      uBottom: { value: new THREE.Color(BACKGROUND.bottom) },
      uSteep: { value: BACKGROUND.steep },
    }),
    [],
  )

  return (
    <mesh scale={100}>
      <sphereGeometry args={[1, 32, 32]} />
      <shaderMaterial
        side={THREE.BackSide}
        depthWrite={false}
        uniforms={uniforms}
        vertexShader={/* glsl */ `
          varying vec3 vDir;
          void main() {
            vDir = normalize(position);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `}
        fragmentShader={/* glsl */ `
          uniform vec3 uTop;
          uniform vec3 uBottom;
          uniform float uSteep;
          varying vec3 vDir;
          void main() {
            float t = clamp(vDir.y * uSteep * 0.5 + 0.5, 0.0, 1.0);
            gl_FragColor = vec4(mix(uBottom, uTop, t), 1.0);
          }
        `}
      />
    </mesh>
  )
}
