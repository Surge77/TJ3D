// Project write-ups: one markdown file per project in src/content/works/<slug>.md, inlined at
// build time. Frontmatter (between the --- lines, every field optional):
//   title   heading (falls back to the list name)
//   banner  image path under public/, e.g. works/devtrends/banner.jpg
//   year    year
//   role    what I did
//   tags    [Next.js, Supabase]
//   link    live demo URL       → "Live demo" button
//   repo    source URL          → "Source" button
// The body is plain markdown; image paths are public-relative like the banner.

import { assetUrl } from './assets'

export interface WorkDoc {
  slug: string
  title?: string
  banner?: string
  year?: string
  role?: string
  tags?: string[]
  link?: string
  repo?: string
  body: string
}

type Frontmatter = Record<string, string | string[]>

/** Minimal frontmatter parser: `key: value` lines, arrays as `[a, b]`. */
export function parseFrontmatter(raw: string): { data: Frontmatter; body: string } {
  const m = /^---\s*\r?\n([\s\S]*?)\r?\n---\s*\r?\n?([\s\S]*)$/.exec(raw)
  if (!m) return { data: {}, body: raw.trim() }
  const data: Frontmatter = {}
  for (const line of m[1].split(/\r?\n/)) {
    const mm = /^([A-Za-z0-9_-]+)\s*:\s*(.*)$/.exec(line.trim())
    if (!mm) continue
    const rawVal = mm[2].trim()
    const unquote = (s: string) => s.trim().replace(/^['"]|['"]$/g, '')
    data[mm[1]] =
      rawVal.startsWith('[') && rawVal.endsWith(']')
        ? rawVal.slice(1, -1).split(',').map(unquote).filter(Boolean)
        : unquote(rawVal)
  }
  return { data, body: m[2].trim() }
}

export function toWorkDoc(slug: string, raw: string): WorkDoc {
  const { data, body } = parseFrontmatter(raw)
  const doc = { slug, ...data, body } as WorkDoc
  if (doc.banner) doc.banner = assetUrl(doc.banner)
  return doc
}

const files = import.meta.glob('../content/works/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>

const docs: Record<string, WorkDoc> = {}
for (const path in files) {
  const slug = path.split('/').pop()!.replace(/\.md$/, '')
  docs[slug] = toWorkDoc(slug, files[path])
}

export function getWorkDoc(slug?: string): WorkDoc | null {
  return slug ? docs[slug] || null : null
}

export function allWorkDocSlugs(): string[] {
  return Object.keys(docs)
}
