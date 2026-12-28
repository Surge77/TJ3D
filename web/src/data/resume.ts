// Résumé timeline. Entry k lines up with camera stop FOCUS_POINTS[k-1] (src/data/focusPoints.ts),
// so the number of entries must match that list; a test enforces it.

import { SOCIAL_LINKS, type SocialLink } from './profile'

export interface ResumeEntry {
  period: string
  place: string
  role?: string
  points?: string[]
  /** Optional link row under the entry (rendered as icon buttons). */
  links?: SocialLink[]
}

export const RESUME_TITLE = 'Résumé'

export const RESUME: ResumeEntry[] = [
  {
    period: '2022 – 2026',
    place: 'Walchand Institute of Technology · Solapur',
    role: 'B.Tech, Electronics & Computer Engineering',
    points: ['CGPA 8.62 / 10'],
  },
  {
    period: 'Jan – Mar 2025',
    place: 'Anvistar Private Limited · Remote',
    role: 'Web Development Intern',
    points: [
      'Built HomeLands, a full-stack accommodation marketplace (Next.js, TypeScript, Prisma, PostgreSQL)',
      'Faceted search plus natural-language search over listings with an LLM',
      'Authentication, role-based admin CRUD, Vercel deployment with CI',
    ],
  },
  {
    period: '2025 – Now',
    place: 'Building in public · GitHub',
    role: '88 public repositories',
    points: [
      'Storage and matching engines in C++ and Rust',
      'RAG, multi-agent and LLM-eval tooling in Python',
      'Real-time and full-stack products in TypeScript, Go and Java',
    ],
    links: SOCIAL_LINKS.filter((l) => l.id === 'github'),
  },
  {
    period: 'Aug 2026 – Now',
    place: 'Dream Monks · Remote',
    role: 'Software Development Engineer, Intern',
    points: [
      'NestJS service that syncs users, organisations and products into Frappe CRM, idempotent with a PostgreSQL audit log; 138 Jest tests',
      'Six-step medicine-data ETL into 246K PostgreSQL rows as scheduled Hatchet workflows; 104 pytest tests',
      'Drug-alert notifications on a transactional outbox: no duplicates across outage, retry and replay drills; 168 tests',
    ],
  },
  {
    period: 'Now',
    place: 'Open to work',
    role: 'Full-time roles and freelance projects',
    points: [
      'AI features that hold up: RAG over your documents, LLM evals, MCP servers',
      'Backends where correctness matters: ledgers, queues, real-time sync',
    ],
    links: SOCIAL_LINKS,
  },
]
