import { readFileSync } from 'node:fs'
import type { Page } from '@playwright/test'

import { expect, test, USER_ID } from './fakeAccount'

const SITE = 'Carnet de sport'
const ID = '22222222-2222-4222-8222-222222222222'
/** Adresse, titre attendu, route d'`App.tsx`. */
const TITLES: [path: string, title: string, route: string][] = [
  ['/', 'Accueil', '/'],
  ['/workouts', 'Séances', '/workouts'],
  ['/workouts/new', 'Ajouter une séance', '/workouts/new'],
  [`/workouts/${ID}`, 'Footing du parc', '/workouts/:workoutId'],
  ['/progress', 'Progression', '/progress'],
  [`/workouts/${ID}/edit`, 'Modifier «\u00a0Footing du parc\u00a0»', '/workouts/:workoutId/edit'],
  ['/workouts/inconnue', 'Séance', '/workouts/:workoutId'],
  ['/templates', 'Modèles', '/templates'],
  [`/templates/${ID}/start`, 'Démarrer «\u00a0Épaules et bras\u00a0»', '/templates/:templateId/start'],
  [`/templates/${ID}/edit`, 'Modifier le modèle «\u00a0Épaules et bras\u00a0»', '/templates/:templateId/edit'],
  ['/body', 'Profil physique', '/body'],
  [`/planning/${ID}/start`, 'Démarrer «\u00a0Sortie longue\u00a0»', '/planning/:plannedId/start'],
  ['/planning', 'Planning', '/planning'],
  ['/profile', 'Mon profil', '/profile'],
  ['/challenges', 'Défis', '/challenges'],
  ['/seance-live', 'Séance en direct', '/seance-live'],
  ['/tools', 'Outils', '/tools'],
  ['/minuteur', 'Minuteur', '/minuteur'],
  ['/avis', 'Votre avis', '/avis'],
  ['/nulle-part', 'Page introuvable', '*'],
]
const REDIRECTS = ['/auth']

test.beforeEach(({ account }) => {
  const values = { category: 'course', duration: 45, intensity: 'Moyenne', feeling: 'Bon', trend: 'stable', notes: '', improvementIdea: '', details: {} }
  const row = { id: ID, user_id: USER_ID, created_at: '2026-01-05T10:00:00Z' }
  account.tables.workouts = [{ ...row, title: 'Footing du parc', sport: 'course', date: '2026-01-05', duration: 45, intensity: 'Moyenne', feeling: 'Bon', details: {} }]
  account.tables.workout_templates = [{ ...row, name: 'Épaules et bras', category: 'course', payload: { ...values, title: 'Épaules et bras', date: '' } }]
  account.tables.planned_workouts = [{ ...row, title: 'Sortie longue', sport: 'course', date: '2030-01-05', duration: 45, intensity: 'Moyenne', details: {} }]
})

const expectTitle = (page: Page, title: string) => expect(page, title).toHaveTitle(`${title} · ${SITE}`)

/** Ouvre une adresse sans recharger la page, comme un lien du carnet. */
const follow = (page: Page, path: string) =>
  page.evaluate((to) => {
    window.history.pushState(null, '', to)
    window.dispatchEvent(new PopStateEvent('popstate'))
  }, path)

test('chaque page a son titre : lien direct, changement de page, retour arrière', async ({ page }) => {
  test.setTimeout(120_000)
  // Une page ajoutée à `App.tsx` doit l'être ici aussi.
  const routes = [...readFileSync('src/App.tsx', 'utf8').matchAll(/path="([^"]+)"/g)].map((match) => match[1])
  const visited = TITLES.map(([, , route]) => route)
  expect(routes.filter((route) => route !== '*' && !visited.includes(route) && !REDIRECTS.includes(route))).toEqual([])

  for (const [path, title] of TITLES) {
    await page.goto(path)
    await expectTitle(page, title)
  }
  // Sans rechargement : aucun titre ne doit rester de la page d'avant.
  for (const [path, title] of TITLES) {
    await follow(page, path)
    await expectTitle(page, title)
  }
  for (const [path, title] of TITLES.slice(0, -1).reverse()) {
    await page.goBack()
    await expect(page).toHaveURL(path)
    await expectTitle(page, title)
  }
})

test('le titre de la séance en direct ne reste pas après elle', async ({ page }) => {
  await page.goto('/seance-live')
  await expectTitle(page, 'Séance en direct')
  await page.getByRole('link', { name: 'Séances' }).filter({ visible: true }).first().click()
  await expect(page).toHaveURL('/workouts')
  await expectTitle(page, 'Séances')
  await page.getByText('Footing du parc').first().click()
  await expectTitle(page, 'Footing du parc')
  await page.goBack()
  await expectTitle(page, 'Séances')
})

test('sans compte, l’onglet dit « Connexion » ou « Créer un compte »', async ({ page }) => {
  await page.addInitScript(() => window.localStorage.clear())
  await page.goto('/auth')
  await expectTitle(page, 'Connexion')
  await page.goto('/auth?inscription')
  await expectTitle(page, 'Créer un compte')
})
