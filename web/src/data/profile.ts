// Who the site is about: hero copy, the corner labels on the first screen, and social links.

export interface SocialLink {
  id: 'github' | 'linkedin' | 'leetcode'
  label: string
  href: string
}

export const PROFILE = {
  name: 'Tejas Deshmane',
  role: 'Software Engineer · AI/ML',
  location: 'Based in Pune, India',
  year: 'Portfolio — 2026',
  motto: 'Build · Measure · Ship',
  hero: {
    title: 'About Tejas',
    paragraphs: [
      "I'm Tejas, a software engineer from Pune. I build AI systems that have to be right and backends that have to stay up: retrieval that cites its sources, eval harnesses that gate releases, a matching engine, a storage engine. I ship with tests, and I measure before I claim.",
    ],
  },
}

export const SOCIAL_LINKS: SocialLink[] = [
  { id: 'github', label: 'GitHub', href: 'https://github.com/Surge77' },
  { id: 'linkedin', label: 'LinkedIn', href: 'https://www.linkedin.com/in/tjx7777' },
  { id: 'leetcode', label: 'LeetCode notes', href: 'https://surge77.github.io/Leetcode-Dump/' },
]
