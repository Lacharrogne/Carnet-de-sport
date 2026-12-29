import { mipopFiles } from './mipops'

/**
 * Prépare l'ouverture sans réseau : les pages utiles à la salle sont chargées
 * une fois au calme, pour que le service worker les garde.
 */
const PAGES = [
  () => import('../pages/DashboardPage'),
  () => import('../pages/WorkoutsPage'),
  () => import('../pages/WorkoutDetailPage'),
  () => import('../pages/NewWorkoutPage'),
  () => import('../pages/EditWorkoutPage'),
  () => import('../pages/LiveSessionPage'),
  () => import('../pages/IntervalTimerPage'),
  () => import('../pages/TemplatesPage'),
  () => import('../pages/StartTemplatePage'),
  () => import('../pages/PlanningPage'),
  () => import('../pages/EditTemplatePage'),
  () => import('../pages/ProgressPage'),
  () => import('../pages/BodyPage'),
  () => import('../pages/ChallengesPage'),
  () => import('../pages/ToolsPage'),
  () => import('../pages/ProfilePage'),
]

/** Code, polices et images de l'appli. */
const KEPT_FILES = /\/assets\/|\.(woff2|webp|png|svg)$/

let isStarted = false

export async function prepareOffline(): Promise<void> {
  if (isStarted || !import.meta.env.PROD || !('serviceWorker' in navigator) || !navigator.onLine) return
  isStarted = true
  try {
    await navigator.serviceWorker.ready
    for (const page of PAGES) await page()
    // Les fichiers chargés avant que le service worker prenne la main n'y sont pas encore.
    const files = new Set(
      performance
        .getEntriesByType('resource')
        .map((entry) => entry.name)
        .filter((url) => url.startsWith(window.location.origin) && KEPT_FILES.test(url)),
    )
    // Écrans vides : leurs dessins ne sont pas encore passés à l'écran.
    for (const file of mipopFiles()) files.add(new URL(file, window.location.origin).href)
    for (const url of files) if (!(await caches.match(url))) await fetch(url)
  } catch {
    // Réseau coupé en route : on recommencera à la prochaine ouverture.
    isStarted = false
  }
}
