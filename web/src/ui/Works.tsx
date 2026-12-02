import { lazy, Suspense, useEffect, useRef, useState, type Ref } from 'react'
import { motion, AnimatePresence, useScroll, useTransform } from 'framer-motion'
import { SECTION_COVERS, WORKS_COPY, WORK_SECTIONS, type WorkListItem, type WorkSection } from '../data/works'
// The write-up dialog pulls in react-markdown; load it on first open instead of up front.
const WorkDetail = lazy(() => import('./WorkDetail'))

// One list row: project name left, meta right, hairline between rows; opens the write-up.
function WorkLine({ item, onOpen }: { item: WorkListItem; onOpen: (item: WorkListItem) => void }) {
  return (
    <li className="wk-line">
      <button className="wk-line-btn" onClick={() => onOpen(item)}>
        <span className="wk-line-name">{item.name}</span>
        {item.meta && (
          <span className="wk-line-meta">
            <span className="wk-line-num">{item.meta}</span>
          </span>
        )}
      </button>
    </li>
  )
}

// A full-height section card: cover image, number + title, project list.
function SectionCard({ section, onOpen }: { section: WorkSection; onOpen: (item: WorkListItem) => void }) {
  const [coverError, setCoverError] = useState(false)
  const cover = SECTION_COVERS[section.id]
  return (
    <div className="wk-card">
      <div className="wk-card-head">
        <span className="wk-card-no">{section.no}</span>
        <h3 className="wk-card-title">{section.title}</h3>
        <span className="wk-card-tagline">{section.tagline}</span>
      </div>
      <div className="wk-card-cover">
        {cover && !coverError ? (
          <img src={cover} alt="" loading="lazy" onError={() => setCoverError(true)} />
        ) : (
          <div className="wk-card-cover-ph" aria-hidden="true">
            <span className="wk-card-cover-no">{section.no}</span>
          </div>
        )}
      </div>
      <div className="wk-card-body">
        <ul className="wk-list">
          {section.items.map((it) => (
            <WorkLine key={it.slug} item={it} onOpen={onOpen} />
          ))}
        </ul>
        {section.footer && (
          <div className="wk-foot">
            <p className="wk-foot-line">{section.footer}</p>
          </div>
        )}
      </div>
    </div>
  )
}

// Pinned gallery: vertical scroll drives a horizontal pan across the section cards.
export default function Works({ innerRef }: { innerRef: Ref<HTMLElement> }) {
  const [active, setActive] = useState<WorkListItem | null>(null)
  const galleryRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: galleryRef, offset: ['start start', 'end end'] })

  // Horizontal travel = track width − viewport width; re-measured on resize.
  const [scrollRange, setScrollRange] = useState(0)
  useEffect(() => {
    const el = trackRef.current
    if (!el) return
    const measure = () => setScrollRange(Math.max(0, el.scrollWidth - window.innerWidth))
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    window.addEventListener('resize', measure)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [])

  const x = useTransform(scrollYProgress, [0, 1], [0, -scrollRange])
  const hintOpacity = useTransform(scrollYProgress, [0.85, 1], [1, 0])

  // While a write-up is open: lock page scroll and close on Escape.
  useEffect(() => {
    if (!active) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setActive(null)
    window.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [active])

  return (
    <section className="works" id="works" ref={innerRef}>
      <div className="wk-gallery" ref={galleryRef} style={{ height: `calc(100vh + ${scrollRange}px)` }}>
        <div className="wk-gallery-sticky">
          <span className="wk-gallery-title">{WORKS_COPY.title}</span>
          <motion.div className="wk-track" ref={trackRef} style={{ x }}>
            {WORK_SECTIONS.map((s) => (
              <SectionCard key={s.id} section={s} onOpen={setActive} />
            ))}
          </motion.div>
          <div className="wk-progress" aria-hidden="true">
            <motion.div className="wk-progress-fill" style={{ scaleX: scrollYProgress }} />
          </div>
          <motion.span className="wk-hint" style={{ opacity: hintOpacity }} aria-hidden="true">
            {WORKS_COPY.hint}
          </motion.span>
        </div>
      </div>

      <Suspense fallback={null}>
        <AnimatePresence>
          {active && <WorkDetail key={active.slug} item={active} onClose={() => setActive(null)} />}
        </AnimatePresence>
      </Suspense>
    </section>
  )
}
