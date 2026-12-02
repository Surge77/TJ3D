import { motion } from 'framer-motion'
import SocialIcon from './SocialIcons'
import { FOCUS_POINTS } from '../data/focusPoints'
import { RESUME, RESUME_TITLE, type ResumeEntry } from '../data/resume'
import type { SocialLink } from '../data/profile'

const EASE = [0.22, 1, 0.36, 1]
const containerV = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.04 } },
}
const itemV = {
  hidden: { opacity: 0, y: 26 },
  show: { opacity: 1, y: 0, transition: { duration: 0.75, ease: EASE } },
}

function LinkRow({ links }: { links: SocialLink[] }) {
  return (
    <motion.div className="tl-logos" variants={itemV}>
      {links.map((l) => (
        <a
          key={l.id}
          className="tl-logo"
          href={l.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={l.label}
          title={l.label}
        >
          <SocialIcon id={l.id} />
        </a>
      ))}
    </motion.div>
  )
}

// Each entry carries data-point = its glb focus anchor; scene/Figure.tsx reads these elements to decide
// which camera stop the scroll position is at.
function Entry({ entry, index }: { entry: ResumeEntry; index: number }) {
  return (
    <motion.div
      className="tl-entry"
      data-point={FOCUS_POINTS[index]}
      variants={containerV}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-12% 0px -12% 0px' }}
    >
      <motion.span className="tl-dot" variants={itemV} aria-hidden="true" />
      <div className="tl-body">
        <motion.div className="tl-period" variants={itemV}>
          {entry.period}
        </motion.div>
        <motion.div className="tl-head" variants={itemV}>
          <h3 className="tl-place">{entry.place}</h3>
        </motion.div>
        {entry.role && (
          <motion.div className="tl-role" variants={itemV}>
            {entry.role}
          </motion.div>
        )}
        {entry.points && (
          <motion.ul className="tl-points" variants={itemV}>
            {entry.points.map((p, i) => (
              <li key={i}>{p}</li>
            ))}
          </motion.ul>
        )}
        {entry.links && <LinkRow links={entry.links} />}
      </div>
    </motion.div>
  )
}

export default function Resume() {
  return (
    <section className="resume" id="resume">
      <motion.h2
        className="resume-title"
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-10% 0px' }}
        transition={{ duration: 0.7, ease: EASE }}
      >
        {RESUME_TITLE}
      </motion.h2>
      <div className="timeline">
        {RESUME.map((e, i) => (
          <Entry key={i} entry={e} index={i} />
        ))}
      </div>
    </section>
  )
}
