import { useMemo } from 'react'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { PROFILE } from '../data/profile'

// Museum plinth under the bust, with an engraved brass nameplate. The bust's flat bottom cut sits
// on the top face, so it reads as a collectible figure instead of a floating head.
const PLINTH = {
  width: 0.7,
  depth: 0.52,
  height: 1.1,
  color: '#1d1b1a',
  plate: { width: 0.3, height: 0.075, y: -0.075, color: '#b08a4a' },
  lines: [PROFILE.name.toUpperCase(), 'SOFTWARE ENGINEER · 2026'],
}

function nameplateTexture(lines: string[]): THREE.CanvasTexture {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 256
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = PLINTH.plate.color
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = '#3b2a12'
  ctx.font = '600 84px "Helvetica Neue", Arial, sans-serif'
  ctx.fillText(lines[0], 512, 100)
  ctx.font = '500 44px "Helvetica Neue", Arial, sans-serif'
  ctx.fillText(lines[1], 512, 186)
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

export default function Plinth() {
  const p = PLINTH
  const plate = useMemo(() => nameplateTexture(p.lines), [p.lines])
  return (
    <group>
      <RoundedBox
        args={[p.width, p.height, p.depth]}
        radius={0.012}
        smoothness={3}
        position={[0, -p.height / 2 - 0.001, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial color={p.color} roughness={0.55} metalness={0.05} />
      </RoundedBox>
      <mesh position={[0, p.plate.y, p.depth / 2 + 0.002]} receiveShadow>
        <planeGeometry args={[p.plate.width, p.plate.height]} />
        <meshStandardMaterial map={plate} roughness={0.35} metalness={0.75} />
      </mesh>
    </group>
  )
}
