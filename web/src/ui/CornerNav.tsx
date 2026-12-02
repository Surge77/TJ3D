import SocialIcon from './SocialIcons'
import { SOCIAL_LINKS } from '../data/profile'

// Fixed top-right links (the original has a GitHub button and a language pill here).
export default function CornerNav() {
  const github = SOCIAL_LINKS.find((l) => l.id === 'github')!
  const linkedin = SOCIAL_LINKS.find((l) => l.id === 'linkedin')!
  return (
    <nav className="corner-nav" aria-label="Profiles">
      <a className="corner-icon" href={github.href} target="_blank" rel="noopener noreferrer" aria-label="GitHub">
        <SocialIcon id="github" />
      </a>
      <a className="corner-pill" href={linkedin.href} target="_blank" rel="noopener noreferrer">
        Hire me
      </a>
    </nav>
  )
}
