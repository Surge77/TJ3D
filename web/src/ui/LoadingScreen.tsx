import { useEffect, useRef, useState } from 'react'
import { useProgress } from '@react-three/drei'

// Full-screen cover until three's loading manager reports 100% (model + HDRI), then fades out
// and unmounts, so the first frame anyone sees is the finished scene. The ring fills with the
// real progress. Timers (not rAF) drive the fade so it also completes in a background tab.
export default function LoadingScreen() {
  const { progress } = useProgress()
  const [reached, setReached] = useState(false)
  const [hiding, setHiding] = useState(false)
  const [removed, setRemoved] = useState(false)
  // Highest progress seen, so the ring never shrinks when assets register in batches.
  const peak = useRef(0)
  peak.current = Math.max(peak.current, Math.min(Math.max(progress, 0), 100))

  useEffect(() => {
    if (progress >= 100) setReached(true)
  }, [progress])

  useEffect(() => {
    if (!reached) return
    const t1 = setTimeout(() => setHiding(true), 400)
    const t2 = setTimeout(() => setRemoved(true), 1100)
    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
    }
  }, [reached])

  if (removed) return null

  const R = 34
  const C = 2 * Math.PI * R
  const offset = C * (1 - peak.current / 100)

  return (
    <div
      className={`loading-screen${hiding ? ' is-hidden' : ''}`}
      role="progressbar"
      aria-label="Loading the 3D scene"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(peak.current)}
    >
      <div className="loading-ring">
        <svg viewBox="0 0 80 80" aria-hidden="true">
          <circle className="lr-track" cx="40" cy="40" r={R} />
          <circle className="lr-arc" cx="40" cy="40" r={R} style={{ strokeDasharray: C, strokeDashoffset: offset }} />
        </svg>
      </div>
    </div>
  )
}
