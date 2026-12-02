// Full-screen film grain. A tiling SVG fractal-noise texture multiplied over the page, nudged a
// few times per second by a stepped CSS animation (paused for prefers-reduced-motion).
// CSS-only on purpose: a second WebGL canvas just for grain costs a GPU context on phones.
const TILE = 180

const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${TILE}' height='${TILE}'>
<filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/>
<feColorMatrix values='0 0 0 0 0.12  0 0 0 0 0.16  0 0 0 0 0.18  0 0 0 -1.6 1.05'/></filter>
<rect width='100%' height='100%' filter='url(#n)'/></svg>`

export const GRAIN_URL = `url("data:image/svg+xml,${encodeURIComponent(svg)}")`

export default function NoiseOverlay() {
  return <div className="grain" aria-hidden="true" style={{ backgroundImage: GRAIN_URL }} />
}
