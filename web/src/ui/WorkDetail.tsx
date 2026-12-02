import { useState } from 'react'
import { motion } from 'framer-motion'
import ReactMarkdown, { defaultUrlTransform } from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { WORKS_COPY, type WorkListItem } from '../data/works'
import { getWorkDoc } from '../data/workDocs'
import { assetUrl } from '../data/assets'

const EASE = [0.22, 1, 0.36, 1]

const mdUrl = (url: string) => defaultUrlTransform(assetUrl(url))

function ExternalLink({ href, label }: { href: string; label: string }) {
  return (
    <a className="wk-detail-link" href={href} target="_blank" rel="noopener noreferrer">
      {label} <span aria-hidden="true">↗</span>
    </a>
  )
}

// Full-screen project write-up: banner, title, tags, markdown body, live/source buttons.
export default function WorkDetail({ item, onClose }: { item: WorkListItem; onClose: () => void }) {
  const [bannerError, setBannerError] = useState(false)
  const doc = getWorkDoc(item.slug)
  const title = doc?.title || item.name
  const sub = [doc?.role, doc?.year].filter(Boolean).join('  ·  ')

  return (
    <>
      <motion.div
        className="wk-detail-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
        onClick={onClose}
      />
      <motion.div
        className="wk-detail"
        role="dialog"
        aria-modal="true"
        aria-label={title}
        initial={{ opacity: 0, scale: 0.985, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.99, y: 6 }}
        transition={{ duration: 0.42, ease: EASE }}
      >
        <button className="wk-detail-close" onClick={onClose} aria-label={WORKS_COPY.closeLabel} autoFocus>
          ✕
        </button>

        {doc?.banner && !bannerError ? (
          <div className="wk-detail-banner">
            <img src={doc.banner} alt={`${title} screenshot`} onError={() => setBannerError(true)} />
          </div>
        ) : (
          <div className="wk-detail-banner is-ph" aria-hidden="true">
            <span className="wk-detail-ph-text">{title}</span>
          </div>
        )}

        <article className="wk-detail-article">
          <header className="wk-detail-head">
            <h3 className="wk-detail-title">{title}</h3>
            {sub && <div className="wk-detail-sub">{sub}</div>}
            {doc?.tags && doc.tags.length > 0 && (
              <div className="wk-detail-tags">
                {doc.tags.map((t) => (
                  <span key={t} className="wk-badge">
                    {t}
                  </span>
                ))}
              </div>
            )}
          </header>

          {doc?.body ? (
            <div className="wk-md">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                urlTransform={mdUrl}
                components={{ a: (props) => <a {...props} target="_blank" rel="noopener noreferrer" /> }}
              >
                {doc.body}
              </ReactMarkdown>
            </div>
          ) : (
            <p className="wk-detail-desc">{item.meta}</p>
          )}

          {(doc?.link || doc?.repo) && (
            <div className="wk-detail-actions">
              {doc.link && <ExternalLink href={doc.link} label={WORKS_COPY.liveLabel} />}
              {doc.repo && <ExternalLink href={doc.repo} label={WORKS_COPY.repoLabel} />}
            </div>
          )}
        </article>
      </motion.div>
    </>
  )
}
