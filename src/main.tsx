// Capte `beforeinstallprompt` dès le chargement (avant le rendu React), sinon
// l'événement est raté et l'installation n'est jamais proposée (surtout sur PC).
import './lib/installPrompt'
import './lib/errorReporting'
import { installPlayful } from './lib/playful'
import CelebrationHost from './components/playful/CelebrationHost'
import { initCursor } from './lib/cursorPreference'
import './lib/measurementsSync'
import { StrictMode } from 'react'
import { keepPush } from './lib/push'
import { readStoredUser, supabase } from './services/supabaseClient'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

// Animations ludiques : explosions d'emoji déclaratives (data-burst).
installPlayful()
// Curseur signature (ou curseur système selon la préférence enregistrée).
initCursor()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
    <CelebrationHost />
  </StrictMode>,
)

// PWA : enregistrement du service worker (uniquement en production).
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    window.setTimeout(
      () => void keepPush(supabase, 'sport', readStoredUser()?.id ?? null),
      4000,
    )
    navigator.serviceWorker.register('/sw.js').catch((error) => {
      // Refusé par le navigateur (navigation privée, robot, extension) : le site marche sans.
      console.warn('Échec de l’enregistrement du service worker :', error)
    })
  })
}
