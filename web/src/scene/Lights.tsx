import Env from './Env'

// HDRI image-based light + hemisphere fill + warm key and cool rim directional lights.
// Every value is a plain constant: edit here to relight the figure.
const LIGHTS = {
  envIntensity: 0.9,
  hemiIntensity: 0.9,
  hemiSky: '#ffffff',
  hemiGround: '#3a2a22',
  keyIntensity: 2.6,
  keyColor: '#ffe2cf',
  keyPos: [1.6, 2.4, 2.2] as [number, number, number],
  rimIntensity: 2.4,
  rimColor: '#9fc6ff',
  rimPos: [-2.2, 1.6, -1.8] as [number, number, number],
}

export default function Lights() {
  const c = LIGHTS
  return (
    <>
      <Env intensity={c.envIntensity} rotationY={0} />
      <hemisphereLight args={[c.hemiSky, c.hemiGround, c.hemiIntensity]} />
      <directionalLight
        position={c.keyPos}
        intensity={c.keyIntensity}
        color={c.keyColor}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-bias={-0.0004}
        shadow-normalBias={0.01}
        shadow-camera-left={-1}
        shadow-camera-right={1}
        shadow-camera-top={1}
        shadow-camera-bottom={-1}
        shadow-camera-near={0.5}
        shadow-camera-far={8}
      />
      <directionalLight position={c.rimPos} intensity={c.rimIntensity} color={c.rimColor} />
    </>
  )
}
