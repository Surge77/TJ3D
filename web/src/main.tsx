import { createRoot } from 'react-dom/client'
import App from './App'
import './styles/base.css'
import './styles/hero.css'
import './styles/resume.css'
import './styles/works.css'
import './styles/work-detail.css'
import './styles/loading.css'

createRoot(document.getElementById('root')!).render(<App />)
