import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// Remember whether the visitor last used a pointer or the keyboard, so focus rings
// only ever appear for keyboard users (some controls, like <select>, would otherwise
// show one on a mouse click).
const root = document.documentElement
root.dataset.input = 'mouse'
window.addEventListener('pointerdown', () => (root.dataset.input = 'mouse'), true)
window.addEventListener('keydown', () => (root.dataset.input = 'keyboard'), true)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
