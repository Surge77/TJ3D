import { Suspense, useRef } from 'react'
import { Canvas } from '@react-three/fiber'
import { motion, useScroll, useTransform, type MotionValue } from 'framer-motion'
import * as THREE from 'three'
import Scene from './scene/Scene'
import NoiseOverlay from './ui/NoiseOverlay'
import Resume from './ui/Resume'
import Works from './ui/Works'
import LoadingScreen from './ui/LoadingScreen'
import CornerNav from './ui/CornerNav'
import { useStore } from './store'
import { PROFILE } from './data/profile'

function Backdrop() {
  // Clicking empty space closes any open detail.
  const setActive = useStore((s) => s.setActive)
  return (
    <mesh position={[0, 0, -40]} onClick={() => setActive(null)}>
      <planeGeometry args={[600, 300]} />
      <meshBasicMaterial transparent opacity={0} depthWrite={false} />
    </mesh>
  )
}

function Hero({ scrollY, cueOpacity }: { scrollY: MotionValue<number>; cueOpacity: MotionValue<number> }) {
  const { title, paragraphs } = PROFILE.hero
  // Driven by page scroll, not the block's position: on short viewports the block already sits
  // above 60% of the screen at load, and position-based progress started it half-faded.
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800
  const blur = useTransform(scrollY, [0, vh * 0.35], ['blur(0px)', 'blur(16px)'])
  const opacity = useTransform(scrollY, [0, vh * 0.35], [1, 0])
  // Parallax: the title rises faster and tracks out; the body rises slower.
  const titleY = useTransform(scrollY, [0, vh * 0.6], [0, -96])
  const bodyY = useTransform(scrollY, [0, vh * 0.6], [0, -52])
  const titleSpacing = useTransform(scrollY, [0, vh * 0.6], ['0.01em', '0.42em'])
  return (
    <section className="hero">
      <motion.div className="about" style={{ filter: blur, opacity }}>
        <div className="about-intro">
          <motion.h1 className="about-title" style={{ y: titleY, letterSpacing: titleSpacing }}>
            {title}
          </motion.h1>
          {paragraphs.map((p, i) => (
            <motion.p key={i} className="about-body" style={{ y: bodyY }}>
              {p}
            </motion.p>
          ))}
        </div>
      </motion.div>
      <motion.div className="scroll-cue" style={{ opacity: cueOpacity }} aria-hidden="true">
        <span className="scroll-cue-label">Scroll</span>
        <span className="scroll-cue-track">
          <span className="scroll-cue-dot" />
        </span>
      </motion.div>
    </section>
  )
}

export default function App() {
  const { scrollY } = useScroll()
  // Works overlay: darken the 3D scene as the gallery rises from the bottom to mid-screen.
  const worksRef = useRef(null)
  const { scrollYProgress: worksProgress } = useScroll({
    target: worksRef,
    offset: ['start end', 'start center'],
  })
  const fogBg = useTransform(worksProgress, [0, 1], ['rgba(8, 11, 18, 0)', 'rgba(8, 11, 18, 0.41)'])
  // Darken the scene after the hero so the résumé text stays readable.
  const scrimOpacity = useTransform(scrollY, [0, 520], [0, 0.4])
  const cueOpacity = useTransform(scrollY, [0, 160], [1, 0])
  // Frosted right rail fades in with the résumé (not on the hero).
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800
  const railOpacity = useTransform(scrollY, [vh * 0.5, vh * 1.1], [0, 1])
  const heroChromeOpacity = useTransform(scrollY, [0, 280], [1, 0])

  return (
    <>
      <LoadingScreen />

      <div className="scene-bg">
        <Canvas
          shadows={{ type: THREE.PCFShadowMap }}
          dpr={[1, 2]}
          camera={{ position: [0, 0.5, 1.5], fov: 24, near: 0.03, far: 500 }}
          gl={{ antialias: false, stencil: false, depth: true, toneMapping: THREE.ACESFilmicToneMapping }}
        >
          <color attach="background" args={['#0a0e16']} />
          <Suspense fallback={null}>
            <Backdrop />
            <Scene />
          </Suspense>
        </Canvas>
      </div>

      <motion.div className="scrim" style={{ opacity: scrimOpacity }} aria-hidden="true" />
      <motion.div className="stage-fog" style={{ background: fogBg }} aria-hidden="true" />
      <motion.div className="glass-rail" style={{ opacity: railOpacity }} aria-hidden="true" />

      {/* Hero chrome: hairline frame, corner marks and corner labels; fades on scroll. */}
      <motion.div className="hero-chrome" style={{ opacity: heroChromeOpacity }} aria-hidden="true">
        <div className="hero-frame" />
        <span className="hero-mark tl">+</span>
        <span className="hero-mark tr">+</span>
        <span className="hero-mark bl">+</span>
        <span className="hero-mark br">+</span>
        <div className="hero-meta hm-tl">
          <span className="hm-name">{PROFILE.name}</span>
          <span>{PROFILE.role}</span>
        </div>
        <div className="hero-meta hm-bl">{PROFILE.motto}</div>
        <div className="hero-meta hm-right">{PROFILE.location}</div>
      </motion.div>

      {/* Text scrolls out of sight here instead of running under the corner buttons. */}
      <motion.div className="nav-fade" style={{ opacity: railOpacity }} aria-hidden="true" />
      <CornerNav />
      <NoiseOverlay />

      <main className="content">
        <Hero scrollY={scrollY} cueOpacity={cueOpacity} />
        <Resume />
        <Works innerRef={worksRef} />
      </main>
    </>
  )
}
