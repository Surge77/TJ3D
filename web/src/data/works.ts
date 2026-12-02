// Works gallery: sections → projects. Pure data; Works.tsx only renders it.
// Each item's `slug` links to src/content/works/<slug>.md for the full write-up.

import { assetUrl } from './assets'

export interface WorkListItem {
  name: string
  /** Short right-aligned note on the list row (stack, status). */
  meta?: string
  slug: string
}

export interface WorkSection {
  id: string
  no: string
  title: string
  tagline: string
  items: WorkListItem[]
  /** Small print under the list. */
  footer?: string
}

export const WORKS_COPY = {
  title: 'Works',
  closeLabel: 'Back',
  hint: 'Keep scrolling',
  liveLabel: 'Live demo',
  repoLabel: 'Source',
}

export const WORK_SECTIONS: WorkSection[] = [
  {
    id: 'ai',
    no: '01',
    title: 'AI Engineering',
    tagline: 'RAG · evals · agents',
    items: [
      { name: 'DevTrends', meta: 'Live · LLM fallback across 3 vendors', slug: 'devtrends' },
      { name: 'evalgate', meta: 'LLM-as-judge CI gate', slug: 'evalgate' },
      { name: 'Citewise', meta: 'PDF answers with page citations', slug: 'citewise' },
      { name: 'Atelier', meta: 'Multi-agent DOCX / PPTX', slug: 'atelier' },
      { name: 'AI PR Review Bot', meta: 'Spring AI · Kafka', slug: 'ai-pr-review-bot' },
    ],
    footer: 'Python · TypeScript · Java · Gemini · Groq · Mistral · Chroma · Kafka',
  },
  {
    id: 'products',
    no: '02',
    title: 'Products',
    tagline: 'Shipped and live',
    items: [
      { name: 'CollabBoard', meta: 'Live · real-time + AI copilot', slug: 'collabboard' },
      { name: 'HomeLands', meta: 'Live · marketplace', slug: 'homelands' },
      { name: 'PlainSpeak', meta: 'Live · two-step prompt chain', slug: 'plainspeak' },
    ],
    footer: 'Next.js · React 19 · Liveblocks · Prisma · PostgreSQL · FastAPI',
  },
  {
    id: 'systems',
    no: '03',
    title: 'Systems',
    tagline: 'C++ · Rust · Go · Java',
    items: [
      { name: 'strata', meta: 'LSM-tree storage engine', slug: 'strata' },
      { name: 'LimitBook', meta: 'Live · ~11M orders/s matching', slug: 'limitbook' },
      { name: 'Relay', meta: 'Real-time messaging backend', slug: 'relay' },
      { name: 'Ledger Engine', meta: 'Double-entry payments', slug: 'ledger-engine' },
    ],
    footer: 'Crash recovery · fuzzing · sanitizers · load tests',
  },
  {
    id: 'practice',
    no: '04',
    title: 'Practice & Tools',
    tagline: 'Tested notes · from-scratch DSA · CLIs',
    items: [
      { name: 'LeetCode-Dump', meta: 'Live · 501 tested notes', slug: 'leetcode-dump' },
      { name: 'dsa-lab', meta: '88 topics from scratch', slug: 'dsa-lab' },
      { name: 'Portslayer', meta: 'npm CLI', slug: 'portslayer' },
    ],
  },
]

// Full-height cover on the left of each gallery card. Missing images fall back to a numbered tile.
export const SECTION_COVERS: Record<string, string> = {
  ai: assetUrl('works/covers/ai.jpg'),
  products: assetUrl('works/covers/products.jpg'),
  systems: assetUrl('works/covers/systems.jpg'),
  practice: assetUrl('works/covers/practice.jpg'),
}
