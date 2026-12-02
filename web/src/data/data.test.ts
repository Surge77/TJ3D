import { describe, expect, it } from 'vitest'
import { assetUrl } from './assets'
import { FOCUS_POINTS } from './focusPoints'
import { RESUME } from './resume'
import { allWorkDocSlugs, getWorkDoc, parseFrontmatter, toWorkDoc } from './workDocs'
import { SECTION_COVERS, WORK_SECTIONS } from './works'

describe('assetUrl', () => {
  it('joins public paths onto the base, with or without a leading slash', () => {
    expect(assetUrl('works/a.jpg', './')).toBe('./works/a.jpg')
    expect(assetUrl('/works/a.jpg', '/TJ3D/')).toBe('/TJ3D/works/a.jpg')
    expect(assetUrl('./works/a.jpg', '/TJ3D')).toBe('/TJ3D/works/a.jpg')
  })

  it('leaves absolute URLs and anchors alone', () => {
    expect(assetUrl('https://github.com/Surge77', './')).toBe('https://github.com/Surge77')
    expect(assetUrl('#works', './')).toBe('#works')
  })
})

describe('parseFrontmatter', () => {
  it('reads scalars, quoted values and arrays', () => {
    const { data, body } = parseFrontmatter("---\ntitle: 'A: B'\ntags: [x, 'y z']\nyear: 2026\n---\n\nHello")
    expect(data).toEqual({ title: 'A: B', tags: ['x', 'y z'], year: '2026' })
    expect(body).toBe('Hello')
  })

  it('handles CRLF files and files without frontmatter', () => {
    expect(parseFrontmatter('---\r\ntitle: T\r\n---\r\nBody').data.title).toBe('T')
    expect(parseFrontmatter('just text')).toEqual({ data: {}, body: 'just text' })
  })

  it('resolves the banner against the site base', () => {
    expect(toWorkDoc('s', '---\nbanner: works/s/banner.jpg\n---\n').banner).toMatch(/works\/s\/banner\.jpg$/)
  })
})

describe('site data', () => {
  it('has one résumé entry per camera stop', () => {
    expect(RESUME).toHaveLength(FOCUS_POINTS.length)
  })

  it('has a write-up for every project and no orphan write-ups', () => {
    const slugs = WORK_SECTIONS.flatMap((s) => s.items.map((i) => i.slug))
    expect(new Set(slugs).size).toBe(slugs.length)
    expect([...allWorkDocSlugs()].sort()).toEqual([...slugs].sort())
  })

  it('gives every write-up a title, a body and somewhere to go', () => {
    for (const slug of allWorkDocSlugs()) {
      const doc = getWorkDoc(slug)!
      expect(doc.title, slug).toBeTruthy()
      expect(doc.body.length, slug).toBeGreaterThan(200)
      expect(doc.link || doc.repo, slug).toBeTruthy()
    }
  })

  it('maps a cover for every section', () => {
    for (const s of WORK_SECTIONS) expect(SECTION_COVERS[s.id], s.id).toBeTruthy()
  })
})
