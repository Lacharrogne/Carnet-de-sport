import { expect, expectKeyboardDialog, expectPageOk, setOffline, test, waitForOfflineCopy, USER_ID, type Row } from './fakeAccount'
import type { Locator, Page } from '@playwright/test'

const TEMPLATE_ID = '22222222-2222-4222-8222-222222222222'
const exercise = (id: string, name: string, weight: string): Row => ({
  id,
  name,
  sets: '2',
  reps: '8',
  weight,
  rest: '',
  notes: '',
})

test.beforeEach(({ account }) => {
  account.tables.workout_templates = [
    {
      id: TEMPLATE_ID,
      user_id: USER_ID,
      name: 'Épaules et bras',
      category: 'musculation',
      payload: {
        title: 'Épaules et bras',
        category: 'musculation',
        date: '2026-01-05',
        duration: 45,
        intensity: 'Moyenne',
        feeling: 'Bon',
        trend: 'stable',
        notes: '',
        improvementIdea: '',
        details: {
          strengthExercises: [exercise('a', 'Développé couché', '60'), exercise('b', 'Dips', '')],
        },
      },
      created_at: new Date().toISOString(),
    },
  ]
})

async function doTemplateSession(page: Page) {
  await page.goto(`/templates/${TEMPLATE_ID}/start`)
  await page.getByRole('button', { name: 'Démarrer en direct' }).click()
  const next = page.getByRole('button', { name: /^Valider la série/ })
  await expect(next).toHaveCount(4)
  for (let left = 4; left > 0; left -= 1) {
    await next.first().click()
    await expect(next).toHaveCount(left - 1)
  }
  await page.getByRole('button', { name: 'Terminer' }).click()
  await expect(page).toHaveURL(/\/workouts\/[0-9a-f-]{36}$/)
}

test('une séance faite depuis un modèle est enregistrée et se retrouve', async ({ page, account }) => {
  await doTemplateSession(page)
  await expect(page.getByRole('heading', { name: /Épaules et bras/ }).first()).toBeVisible()
  await expect.poll(() => account.rows('workouts').length).toBe(1)
  expect(account.rows('workouts')[0]).toMatchObject({
    title: 'Épaules et bras',
    sport: 'musculation',
    user_id: USER_ID,
  })

  await page.goto('/workouts')
  await expect(page.getByText('Épaules et bras').first()).toBeVisible()
})

test('une séance finie sans réseau reste visible puis part au retour', async ({
  page,
  account,
}) => {
  await page.goto(`/templates/${TEMPLATE_ID}/start`)
  await page.getByRole('button', { name: 'Démarrer en direct' }).click()
  await page.getByRole('button', { name: 'Valider la série 1' }).first().click()
  await waitForOfflineCopy(page, 'WorkoutDetailPage')
  await setOffline(page, account, true)
  await page.getByRole('button', { name: 'Terminer' }).click()
  // Il reste des séries non cochées : le carnet demande confirmation.
  await page.getByRole('dialog').getByRole('button', { name: 'Terminer' }).click()
  await expect(page).toHaveURL(/\/workouts\/[0-9a-f-]{36}$/)
  // Carnet rouvert, toujours sans réseau.
  await page.reload()
  await expect(page.getByRole('heading', { name: /Épaules et bras/ }).first()).toBeVisible()
  expect(account.rows('workouts')).toHaveLength(0)

  await setOffline(page, account, false)
  await expect.poll(() => account.rows('workouts').length, { timeout: 20_000 }).toBe(1)
})

test('une séance en cours survit à un rechargement', async ({ page }) => {
  await page.goto(`/templates/${TEMPLATE_ID}/start`)
  await page.getByRole('button', { name: 'Démarrer en direct' }).click()
  await page.getByRole('button', { name: 'Valider la série 1' }).first().click()
  await expect(page.getByRole('button', { name: 'Série 1 faite, annuler' })).toHaveCount(1)
  await page.reload()
  await expect(page.getByRole('button', { name: 'Série 1 faite, annuler' })).toHaveCount(1)
})

test('supprimer une séance ne touche pas aux autres', async ({ page, account }) => {
  const workout = (id: string, title: string): Row => ({
    id: `${id.repeat(8)}-1111-4111-8111-111111111111`,
    user_id: USER_ID,
    title,
    sport: 'course',
    date: new Date().toISOString().slice(0, 10),
    duration_minutes: 30,
    intensity: 'Moyenne',
    feeling: 'Bon',
    progress: 'stable',
    details: {},
  })
  account.tables.workouts = [workout('3', 'Footing du matin'), workout('4', 'Fractionné')]
  await page.goto(`/workouts/${account.rows('workouts')[0].id}`)
  await page.getByRole('button', { name: /Supprimer/ }).first().click()
  await page.getByRole('dialog').getByRole('button', { name: /Supprimer/ }).click()
  await expect.poll(() => account.rows('workouts').map((row) => row.title)).toEqual(['Fractionné'])
})

test('les filtres des séances survivent à une fiche ouverte et à un rechargement', async ({ page, account }) => {
  const workout = (id: string, title: string, sport: string, details: Row = {}): Row => ({
    id: `${id.repeat(8)}-1111-4111-8111-111111111111`,
    user_id: USER_ID,
    title,
    sport,
    date: new Date().toISOString().slice(0, 10),
    duration_minutes: 30,
    intensity: 'Moyenne',
    feeling: 'Bon',
    progress: 'stable',
    details,
  })
  account.tables.workouts = [
    workout('3', 'Haut du corps', 'musculation', { strengthExercises: [exercise('a', 'Développé couché', '60')] }),
    workout('4', 'Jambes', 'musculation', { strengthExercises: [exercise('b', 'Squat', '80')] }),
    workout('5', 'Développement', 'course'),
  ]
  const titles = page.locator('main article h3')
  await page.goto('/workouts')
  await expect(titles).toHaveCount(3)
  await page.getByRole('combobox', { name: 'Sport' }).selectOption('musculation')
  // Sans accents et dans le désordre, comme on tape sur un téléphone.
  await page.getByRole('searchbox').fill('couche devel')
  await expect(titles).toHaveText(['Haut du corps'])
  await titles.first().click()
  await expect(page).toHaveURL(/\/workouts\/3/)
  await page.goBack()
  await expect(titles).toHaveText(['Haut du corps'])
  await page.reload()
  await expect(titles).toHaveText(['Haut du corps'])
  await page.getByRole('button', { name: 'Réinitialiser' }).click()
  await expect(titles).toHaveCount(3)
})

test('un onglet resté ouvert après une mise en ligne récupère la page', async ({ page, account }) => {
  let missing = 0
  // Sur le contexte : le service worker charge aussi des fichiers.
  await page.context().route('**/assets/ProfilePage-*.js', (route) => {
    missing += 1
    return missing === 1 ? route.fulfill({ status: 404, body: '' }) : route.fallback()
  })
  await expectPageOk(page, '/profile')
  await expect(page.getByText('petit accroc')).toHaveCount(0)
  await expect.poll(() => missing).toBeGreaterThan(1)
  await expect(page.locator('h1').filter({ visible: true }).first()).toBeVisible()
  expect(account.rows('client_errors')).toEqual([])
})

test('les pages s’ouvrent sans erreur sur un téléphone', async ({ page }) => {
  for (const path of ['/', '/workouts', '/workouts/new', '/templates', '/planning', '/progress', '/body', '/challenges', '/minuteur', '/seance-live', '/profile', '/tools']) {
    await expectPageOk(page, path)
  }
})

test('le lien « Créer mon compte » de la vitrine ouvre l’inscription', async ({ page }) => {
  await page.addInitScript(() => window.localStorage.clear())
  await page.goto('/auth?inscription')
  await expect(page.locator('input[autocomplete="new-password"]')).toBeVisible()
  await page.goto('/auth')
  await expect(page.locator('input[autocomplete="current-password"]')).toBeVisible()
})

test('une séance se répète chaque semaine, puis se modifie ou se retire en série', async ({ page, account }) => {
  const rows = () => [...account.rows('planned_workouts')].sort((a, b) => String(a.date).localeCompare(String(b.date)))
  await page.goto('/planning')
  await page.getByRole('button', { name: /Épaules et bras/ }).first().click()
  await page.getByText('4 semaines', { exact: true }).click()
  await page.getByRole('button', { name: '+ Ajouter au planning' }).click()
  await expect.poll(() => rows().length).toBe(4)
  const days = rows().map((row) => new Date(`${row.date}T12:00:00`).getTime())
  expect(days.slice(1).map((day, index) => Math.round((day - days[index]!) / 86_400_000))).toEqual([7, 7, 7])

  // Modifier la première et les suivantes.
  await page.getByRole('button', { name: 'Modifier Épaules et bras' }).first().click()
  await page.getByLabel('Nom de la séance').fill('Épaules lourdes')
  await page.getByText('Celle-ci et les 3 suivantes').click()
  await page.getByRole('button', { name: 'Enregistrer les modifications' }).click()
  await expect.poll(() => rows().map((row) => row.title)).toEqual(Array(4).fill('Épaules lourdes'))

  // Une seule retirée, puis toutes les autres.
  await page.getByRole('button', { name: 'Supprimer Épaules lourdes' }).first().click()
  await page.getByRole('button', { name: 'Seulement celle-ci' }).click()
  await expect.poll(() => rows().length).toBe(3)
  await page.getByRole('button', { name: 'Supprimer Épaules lourdes' }).first().click()
  await page.getByRole('button', { name: 'Celle-ci et les 2 suivantes' }).click()
  await expect.poll(() => rows().length).toBe(0)
})

test('une séance prévue se commence et quitte le planning une fois faite', async ({ page, account }) => {
  await page.goto('/planning')
  // Deux semaines : seule la première doit partir.
  await page.getByRole('button', { name: /Épaules et bras/ }).first().click()
  await page.getByText('4 semaines', { exact: true }).click()
  await page.getByRole('button', { name: '+ Ajouter au planning' }).click()
  await expect.poll(() => account.rows('planned_workouts').length).toBe(4)
  const first = account.rows('planned_workouts').map((row) => String(row.date)).sort()[0]

  await page.goto('/')
  await page.getByRole('link', { name: 'Commencer', exact: true }).click()
  await page.getByRole('button', { name: 'Démarrer en direct' }).click()
  await page.getByRole('button', { name: 'Valider la série 1' }).first().click()
  // Une séance pas finie reste prévue.
  expect(account.rows('planned_workouts')).toHaveLength(4)
  await page.getByRole('button', { name: 'Terminer' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Terminer' }).click()
  await expect(page).toHaveURL(/\/workouts\/[0-9a-f-]{36}$/)
  await expect.poll(() => account.rows('planned_workouts').length).toBe(3)
  expect(account.rows('planned_workouts').some((row) => row.date === first)).toBe(false)
  expect(account.rows('workouts')).toHaveLength(1)

  // Notée après coup, dans le formulaire.
  await page.goto('/planning')
  await page.getByRole('link', { name: 'Commencer Épaules et bras' }).first().click()
  await page.getByRole('button', { name: 'Noter la séance faite' }).click()
  await page.getByRole('button', { name: 'Enregistrer la séance' }).click()
  await expect.poll(() => account.rows('planned_workouts').length).toBe(2)
  expect(account.rows('workouts')).toHaveLength(2)
})

test('en pleine séance, un exercice se remplace et un autre s’ajoute par les cartes', async ({ page, account }) => {
  await page.goto(`/templates/${TEMPLATE_ID}/start`)
  await page.getByRole('button', { name: 'Démarrer en direct' }).click()
  await page.getByRole('button', { name: 'Valider la série 1' }).first().click()

  // Machine prise : la série faite reste, la suite passe sur un autre exercice.
  await page.getByRole('button', { name: 'Remplacer' }).first().click()
  await expect(page.getByRole('button', { name: 'Développé couché', exact: true })).toHaveCount(0)
  await page.getByRole('button', { name: 'Développé incliné', exact: true }).click()
  const names = page.getByLabel(/^Nom de l’exercice/)
  await expect(names).toHaveCount(3)
  await expect(names.nth(1)).toHaveValue('Développé incliné')

  await page.getByRole('button', { name: '+ Ajouter un exercice' }).click()
  await page.getByRole('searchbox', { name: 'Chercher un exercice' }).fill('squat bulgare')
  await page.getByRole('button', { name: /bulgare/i }).first().click()
  await page.getByRole('button', { name: 'Revenir à la séance' }).click()
  await expect(names).toHaveCount(4)

  // « Terminer » reste touchable même en bas de la séance.
  await names.last().evaluate((input) => input.scrollIntoView({ block: 'center' }))
  await expect(names.last()).toBeInViewport()
  const box = await page.getByRole('button', { name: 'Terminer' }).boundingBox()
  const bar = await page.locator('.pop-header').boundingBox()
  expect(box!.y).toBeGreaterThanOrEqual(bar!.y + bar!.height)

  const next = page.getByRole('button', { name: /^Valider la série/ })
  for (let left = await next.count(); left > 0; left -= 1) await next.first().click()
  await page.getByRole('button', { name: 'Terminer' }).click()
  await expect(page).toHaveURL(/\/workouts\/[0-9a-f-]{36}$/)
  await expect.poll(() => account.rows('workouts').length).toBe(1)
  const text = JSON.stringify(account.rows('workouts')[0])
  for (const name of ['Développé couché', 'Développé incliné', 'Dips']) expect(text).toContain(name)
})

test('une séance prévue sans exercice démarre sur le choix des exercices', async ({ page, account }) => {
  account.tables.planned_workouts = [
    { id: crypto.randomUUID(), user_id: USER_ID, title: 'Jambes', category: 'musculation', date: new Date().toLocaleDateString('sv', { timeZone: 'Europe/Paris' }), duration_minutes: 45, intensity: 'Moyenne', notes: '', status: 'planned' },
  ]
  await page.goto('/planning')
  await page.getByRole('link', { name: 'Commencer Jambes' }).first().click()
  await page.getByRole('button', { name: 'Démarrer en direct' }).click()
  await page.getByRole('searchbox', { name: 'Chercher un exercice' }).fill('squat bulgare')
  await page.getByRole('button', { name: 'Squat bulgare', exact: true }).click()
  await page.getByRole('button', { name: 'Revenir à la séance' }).click()
  await expect(page.getByLabel(/^Nom de l’exercice/)).toHaveCount(1)
})

/** Change une valeur au clavier : on touche le nombre du curseur, puis on tape. */
async function setSlider(root: Locator, name: RegExp, value: string) {
  const slider = root.locator('.pop-slider', { has: root.page().getByRole('slider', { name }) }).first()
  await slider.locator('.pop-slider-value').click()
  const field = slider.locator('input:not([type=range])')
  await field.fill(value)
  await field.press('Enter')
}
const templateExercises = (row: Row) =>
  ((row.payload as Row).details as { strengthExercises: Row[] }).strengthExercises.map(({ name, sets, reps, weight }) => [name, sets, reps, weight])

test('la séance se lance depuis les outils, et seuls les progrès entrent dans le modèle', async ({ page, account }) => {
  const details = (account.rows('workout_templates')[0].payload as Row).details as Row
  details.strengthExercises = [exercise('a', 'Développé couché', '60'), exercise('b', 'Squat', '80'), exercise('c', 'Dips', '')]
  await page.goto('/tools')
  await page.getByRole('main').getByRole('link', { name: /Démarrer une séance/ }).click()
  await expect(page).toHaveURL(/\/seance-live$/)
  await page.getByRole('button', { name: 'Démarrer Épaules et bras' }).click()
  const card = (name: string) => page.locator('section[id^="live-"]').filter({ has: page.locator(`input[value="${name}"]`) })

  // Plus lourd au premier exercice, moins de reps au deuxième, le troisième retiré.
  await setSlider(card('Développé couché'), /Charge/, '65')
  for (let left = 2; left > 0; left -= 1) await card('Développé couché').getByRole('button', { name: /^Valider la série/ }).first().click()
  await card('Squat').scrollIntoViewIfNeeded()
  await setSlider(card('Squat'), /Répétitions/, '5')
  for (let left = 2; left > 0; left -= 1) await card('Squat').getByRole('button', { name: /^Valider la série/ }).first().click()
  await card('Dips').getByRole('button', { name: 'Retirer' }).click()
  await page.getByRole('button', { name: 'Terminer' }).click()
  await expect(page).toHaveURL(/\/workouts\/[0-9a-f-]{36}$/)

  await expect(page.getByRole('heading', { name: 'Garder vos progrès dans le modèle ?' })).toBeVisible()
  await expect(page.getByText('60 → 65 kg')).toBeVisible()
  await expect(page.getByRole('checkbox')).toHaveCount(1)
  await page.getByRole('button', { name: 'Mettre à jour le modèle' }).click()
  await expect(page.getByText(/mis à jour/)).toBeVisible()
  expect(templateExercises(account.rows('workout_templates')[0])).toEqual([
    ['Développé couché', '2', '8', '65'],
    ['Squat', '2', '8', '80'],
    ['Dips', '2', '8', ''],
  ])

  // La question ne revient pas, et la prochaine séance repart du modèle entier.
  await page.reload()
  await expect(page.getByRole('heading', { name: /Épaules et bras/ }).first()).toBeVisible()
  await expect(page.getByText('Garder vos progrès dans le modèle ?')).toHaveCount(0)
  await page.goto('/seance-live')
  await page.getByRole('button', { name: /Épaules et bras/ }).click()
  await expect(page.getByLabel(/^Nom de l’exercice/)).toHaveCount(3)
  await expect(page.getByRole('button', { name: /^Série 1 : 8 reps · 65 kg/ })).toHaveCount(1)
})

test('un progrès laissé sans réponse est proposé au prochain départ', async ({ page, account }) => {
  account.tables.workouts = [{
    id: '33333333-1111-4111-8111-111111111111', user_id: USER_ID, title: 'Épaules et bras', sport: 'musculation',
    date: new Date(Date.now() - 3 * 86_400_000).toLocaleDateString('sv', { timeZone: 'Europe/Paris' }), duration_minutes: 40, intensity: 'Moyenne', feeling: 'Bon', progress: 'stable',
    details: { strengthExercises: [exercise('x', 'Développé couché', '70')] },
  }]
  await page.goto('/seance-live')
  await expect(page.getByText('2 exos · Il y a 3 jours')).toBeVisible()
  await page.getByRole('button', { name: 'Démarrer Épaules et bras' }).click()
  await page.getByRole('button', { name: 'Oui, et garder dans le modèle' }).click()
  await expect(page.getByLabel(/^Nom de l’exercice/)).toHaveCount(2)
  await expect(page.getByRole('button', { name: /^Série 1 : 8 reps · 70 kg/ })).toHaveCount(1)
  await expect.poll(() => templateExercises(account.rows('workout_templates')[0])[0]).toEqual(['Développé couché', '2', '8', '70'])
})

for (const [device, width] of [['téléphone', 390], ['ordinateur', 1280]] as const) {
  test(`depuis la démo, « Créer mon carnet » ouvre l’inscription (${device})`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 })
    await page.addInitScript(() => window.localStorage.clear())
    await page.goto('/')
    await page.getByRole('link', { name: /Créer mon carnet/ }).click()
    // À l'écran sans faire défiler, pas seulement dans la page.
    await expect(page.locator('input[autocomplete="new-password"]')).toBeInViewport({ ratio: 1 })
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Commencez votre carnet de sport')

    // `/auth` seul reste la connexion, même en venant de l'inscription.
    if (width < 1024) await page.getByRole('button', { name: /menu/i }).first().click()
    await page.getByRole('link', { name: 'Se connecter' }).filter({ visible: true }).click()
    await expect(page.locator('input[autocomplete="current-password"]')).toBeVisible()
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Retrouvez votre suivi sportif partout')
  })
}

test('le pied de page mène aux prix et à l’abonnement', async ({ page }) => {
  await page.goto('/')
  const footer = page.locator('footer')
  await expect(footer.getByRole('link', { name: 'Tarifs' })).toHaveAttribute('href', 'https://lescarnets.app/#tarifs')
  await expect(footer.getByRole('link', { name: 'Mon abonnement' })).toHaveAttribute('href', 'https://lescarnets.app/#hub')
})

test('une adresse inconnue le dit, sans renvoyer à l’accueil', async ({ page }) => {
  await page.goto('/page-inexistante-test')
  await expect(page.getByRole('heading', { name: 'Cette page n’existe pas' })).toBeVisible()
  await page.getByRole('link', { name: 'Retour à l’accueil' }).click()
  await expect(page).toHaveURL(/\/$/)
})

for (const width of [375, 1280]) {
  test(`une séance vide montre toutes les erreurs près des champs, au clavier, à ${width} px`, async ({ page, account }) => {
    await page.setViewportSize({ width, height: 740 })
    await page.goto('/workouts/new')
    const name = page.getByLabel('Nom de la séance')
    const notes = page.getByLabel('Notes sur la séance')
    await expect(name).toHaveAttribute('aria-required', 'true')
    await expect(page.getByText('(obligatoire)')).toHaveCount(2)
    await notes.fill('Bonnes sensations')
    const before = account.rows('workouts').length

    const save = page.getByRole('button', { name: 'Enregistrer la séance' })
    await save.focus()
    await page.keyboard.press('Enter')

    // Les deux messages, aucune fenêtre, le curseur dans le nom, sous l'en-tête fixe.
    await expect(name).toBeFocused()
    await expect(name).toHaveAttribute('aria-invalid', 'true')
    await expect(name).toHaveAccessibleDescription('Donnez un nom à votre séance.')
    const slider = page.getByRole('slider', { name: 'Durée', exact: true })
    await expect(slider).toHaveAttribute('aria-invalid', 'true')
    await expect(slider).toHaveAccessibleDescription(/^Ajoutez une durée/)
    await expect(page.getByRole('dialog')).toHaveCount(0)
    const header = (await page.locator('.pop-header').boundingBox())!
    const top = (await page.getByText('Nom de la séance').boundingBox())!.y
    expect(top).toBeGreaterThanOrEqual(header.y + header.height)
    expect(top).toBeLessThan(300)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)

    // Un champ corrigé perd son message ; l'autre garde le sien.
    await page.keyboard.type('Jambes')
    await expect(page.getByText('Donnez un nom à votre séance.')).toHaveCount(0)
    await expect(page.getByText(/^Ajoutez une durée/)).toBeVisible()

    // Second envoi : la saisie de la durée s'ouvre d'elle-même.
    await save.focus()
    await page.keyboard.press('Enter')
    const typed = page.getByLabel('Durée (saisie libre)')
    await expect(typed).toBeFocused()
    await expect(typed).toHaveAccessibleDescription(/^Ajoutez une durée/)
    expect((await typed.boundingBox())!.y).toBeGreaterThanOrEqual(header.y + header.height)
    await page.keyboard.type('45')
    await expect(page.getByText(/^Ajoutez une durée/)).toHaveCount(0)
    await page.keyboard.press('Enter')
    await expect(page.getByRole('button', { name: '45 min' })).toBeFocused()

    await expect(notes).toHaveValue('Bonnes sensations')
    await save.focus()
    await page.keyboard.press('Enter')
    await expect.poll(() => account.rows('workouts').length).toBe(before + 1)
  })
}

for (const width of [375, 1280]) {
  test(`le planning et le profil montrent leurs erreurs près des champs, au clavier, à ${width} px`, async ({ page, account }) => {
    await page.setViewportSize({ width, height: 740 })
    const headerBottom = async () => {
      const box = (await page.locator('.pop-header').boundingBox())!
      return box.y + box.height
    }
    const noOverflow = async () => expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)

    // Planning : nom, date et durée signalés ensemble.
    await page.goto('/planning')
    const name = page.getByLabel('Nom de la séance')
    const date = page.getByLabel('Date', { exact: true })
    const goal = page.getByLabel('Objectif de la séance')
    await goal.fill('Finir fort')
    await date.fill('')
    const add = page.getByRole('button', { name: '+ Ajouter au planning' })
    await add.focus()
    await page.keyboard.press('Enter')
    await expect(name).toBeFocused()
    await expect(name).toHaveAccessibleDescription('Donnez un nom à votre séance.')
    await expect(date).toHaveAccessibleDescription('Choisissez la date de votre séance.')
    await expect(page.getByRole('slider', { name: 'Durée', exact: true })).toHaveAccessibleDescription(/^Ajoutez une durée/)
    await expect(page.getByRole('dialog')).toHaveCount(0)
    expect((await page.getByText('Nom de la séance').boundingBox())!.y).toBeGreaterThanOrEqual(await headerBottom())
    await noOverflow()
    await page.keyboard.type('Footing')
    await date.fill('2030-01-07')
    await expect(page.getByText(/^(Donne un nom|Choisis la date)/)).toHaveCount(0)
    await add.focus()
    await page.keyboard.press('Enter')
    await expect(page.getByLabel('Durée (saisie libre)')).toBeFocused()
    await page.keyboard.type('30')
    await page.keyboard.press('Enter')
    await expect(goal).toHaveValue('Finir fort')
    await add.focus()
    await page.keyboard.press('Enter')
    await expect.poll(() => account.rows('planned_workouts').some((row) => row.title === 'Footing' && row.date === '2030-01-07')).toBe(true)
    // Le formulaire vidé après l'ajout ne signale rien.
    await expect(name).toHaveValue('')
    await expect(name).not.toHaveAttribute('aria-invalid')

    // Profil : pseudo vide, puis fichier refusé.
    await page.goto('/profile')
    const nickname = page.getByLabel('Pseudo')
    await nickname.fill('')
    await page.getByRole('button', { name: 'Enregistrer le profil' }).focus()
    await page.keyboard.press('Enter')
    await expect(nickname).toBeFocused()
    await expect(nickname).toHaveAccessibleDescription('Ajoutez un pseudo pour votre profil.')
    expect((await nickname.boundingBox())!.y).toBeGreaterThanOrEqual(await headerBottom())
    await page.keyboard.type('Sam')
    await expect(page.getByText('Ajoutez un pseudo pour votre profil.')).toHaveCount(0)
    const photo = page.getByLabel('Choisir une image')
    await photo.setInputFiles({ name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('x') })
    await expect(photo).toHaveAccessibleDescription(/^Ce fichier n’est pas une image/)
    await photo.setInputFiles({ name: 'grande.png', mimeType: 'image/png', buffer: Buffer.alloc(3 * 1024 * 1024 + 1) })
    await expect(photo).toHaveAccessibleDescription(/dépasse 3 Mo/)
    await photo.setInputFiles({ name: 'moi.png', mimeType: 'image/png', buffer: Buffer.from('x') })
    await expect(photo).not.toHaveAttribute('aria-invalid')
    await expect(nickname).toHaveValue('Sam')
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await noOverflow()
  })
}

const DRAFT_KEY = 'sport-nouvelle-seance-draft'
const readDraft = (page: Page) =>
  page.evaluate((key) => JSON.parse(localStorage.getItem(key) ?? 'null') as { id?: string; title: string } | null, DRAFT_KEY)
const banner = (page: Page) => page.getByText('Séance pas encore enregistrée')
const saveButton = (page: Page) => page.getByRole('button', { name: 'Enregistrer la séance' })

/** Séance ajoutée à la main ; la durée est tapée sans valider le champ. */
async function fillWorkout(page: Page, title = 'Haut du corps') {
  await page.goto('/workouts/new')
  await page.getByLabel(/^Nom de la séance/).fill(title)
  await page.getByRole('button', { name: /Développé couché/ }).first().click()
  // Sans durée d'abord : l'erreur s'affiche et rien ne part.
  await saveButton(page).click()
  await page.getByRole('button', { name: /^Valider 1 exercice/ }).click()
  const duration = page.getByLabel('Durée (saisie libre)')
  if (!(await duration.count())) {
    await page.locator('.pop-slider', { hasText: 'Durée' }).locator('.pop-slider-value').first().click()
  }
  await duration.fill('45')
}

/** La séance est dans la liste une seule fois, et rien ne dit qu'elle reste à enregistrer. */
async function expectSavedOnce(page: Page, title = 'Haut du corps') {
  await expect(page).toHaveURL(/\/workouts$/)
  for (const step of ['arrivée', 'rechargement']) {
    if (step === 'rechargement') await page.reload()
    await expect(page.getByRole('heading', { name: title })).toHaveCount(1)
    // Une écriture tardive du brouillon arrivait juste après.
    await page.waitForTimeout(400)
    await expect(banner(page)).toHaveCount(0)
  }
}

test('une charge pas encore réglée part de la dernière connue, ou de 0', async ({ page, account }) => {
  const done = (id: string, date: string, weight: string): Row => ({
    id, user_id: USER_ID, title: 'Haut du corps', sport: 'musculation', date, duration: 45, intensity: 'Moyenne', feeling: 'Bon',
    notes: '', details: { strengthExercises: [exercise('x', 'Développé couché', weight)] }, created_at: `${date}T10:00:00.000Z`,
  })
  account.tables.workouts = [done('33333333-3333-4333-8333-333333333331', '2026-12-10', '60'), done('33333333-3333-4333-8333-333333333332', '2026-12-20', '')]
  const template = account.tables.workout_templates[0].payload as Row
  template.details = { strengthExercises: [exercise('a', 'Développé couché', ''), exercise('b', 'Presse à cuisses', '')] }

  await page.goto(`/templates/${TEMPLATE_ID}/start`)
  await page.getByRole('button', { name: 'Démarrer en direct' }).click()
  const more = page.getByRole('button', { name: 'Charge, série 1 : plus' })
  await more.first().click()
  await expect(page.getByRole('button', { name: '60,5 kg', exact: true })).toBeVisible()
  for (let left = 2; left > 0; left -= 1) await page.getByRole('button', { name: /^Valider la série/ }).first().click()
  await more.first().click()
  await expect(page.getByRole('button', { name: '0,5 kg', exact: true })).toBeVisible()
})

test('une première séance enregistrée ne laisse ni brouillon ni bandeau', async ({ page, account }) => {
  await fillWorkout(page)
  // Rien de noté pour l'exercice : on prévient, sans bloquer.
  await expect(page.getByText(/^Sans séries, répétitions ni charge\s: Développé couché/)).toBeVisible()
  const draft = await readDraft(page)
  await saveButton(page).click()
  await expectSavedOnce(page)
  expect(account.rows('workouts')).toHaveLength(1)
  // Même identifiant pour le brouillon et la séance.
  expect(account.rows('workouts')[0].id).toBe(draft?.id)
  expect(await readDraft(page)).toBeNull()
})

test('un double clic n’enregistre qu’une séance', async ({ page, account }) => {
  await fillWorkout(page)
  await saveButton(page).dblclick()
  await expectSavedOnce(page)
  expect(account.rows('workouts')).toHaveLength(1)
  expect(await readDraft(page)).toBeNull()
})

test('un enregistrement refusé garde la saisie, puis réussit sans doublon', async ({ page, account }) => {
  await fillWorkout(page)
  let isRefusing = true
  await page.route('**/rest/v1/workouts*', (route) =>
    isRefusing && route.request().method() === 'POST'
      ? route.fulfill({
          status: 400,
          headers: { 'access-control-allow-origin': '*' },
          contentType: 'application/json',
          body: JSON.stringify({ code: '22P02', message: 'valeur refusée' }),
        })
      : route.fallback(),
  )
  await saveButton(page).click()
  await page.getByRole('dialog').getByRole('button').first().click()
  await expect(page).toHaveURL(/\/workouts\/new$/)
  // Le formulaire reste utilisable, et ce qui change ensuite est gardé aussi.
  await page.getByLabel(/^Nom de la séance/).fill('Haut du corps lourd')
  await expect.poll(async () => (await readDraft(page))?.title).toBe('Haut du corps lourd')
  const draft = await readDraft(page)

  await page.goto('/workouts')
  await expect(banner(page)).toBeVisible()
  isRefusing = false
  await page.getByRole('button', { name: 'Relire et enregistrer' }).click()
  await saveButton(page).click()
  await expectSavedOnce(page, 'Haut du corps lourd')
  expect(account.rows('workouts').map((row) => row.id)).toEqual([draft?.id])
  expect(await readDraft(page)).toBeNull()
})

test('une réponse perdue en route ne crée pas de doublon', async ({ page, account }) => {
  await fillWorkout(page)
  // La base a écrit la séance, mais le téléphone ne le sait pas.
  account.loseNextReply('workouts')
  await saveButton(page).click()
  await expectSavedOnce(page)
  await expect.poll(() => readDraft(page), { timeout: 20_000 }).toBeNull()
  expect(account.rows('workouts')).toHaveLength(1)
})

test('sans réseau, le brouillon reste jusqu’à la confirmation du compte', async ({ page, account }) => {
  await fillWorkout(page)
  const draft = await readDraft(page)
  expect(draft?.id).toBeTruthy()
  await waitForOfflineCopy(page, 'WorkoutsPage')
  await setOffline(page, account, true)
  await saveButton(page).click()
  await expectSavedOnce(page)
  expect(account.rows('workouts')).toHaveLength(0)
  expect((await readDraft(page))?.id).toBe(draft?.id)

  // Une autre séance part d'un formulaire vide, pas de celle qui attend.
  await page.getByRole('button', { name: /Ajouter une séance/ }).first().click()
  await expect(page.getByLabel(/^Nom de la séance/)).toHaveValue('')
  expect((await readDraft(page))?.id).toBe(draft?.id)
  await page.goBack()

  await setOffline(page, account, false)
  await expect.poll(() => account.rows('workouts').map((row) => row.id), { timeout: 20_000 }).toEqual([draft?.id])
  await expect.poll(() => readDraft(page), { timeout: 20_000 }).toBeNull()
  await expectSavedOnce(page)
})

test('au chargement, seul le brouillon d’une séance déjà enregistrée est retiré', async ({ page, account }) => {
  await fillWorkout(page)
  const draft = await readDraft(page)
  await saveButton(page).click()
  await expectSavedOnce(page)

  const putBack = (id: string) =>
    page.evaluate(([key, value]) => localStorage.setItem(key, value), [DRAFT_KEY, JSON.stringify({ ...draft, id })])
  await putBack(String(draft?.id))
  await page.reload()
  await expectSavedOnce(page)
  expect(await readDraft(page)).toBeNull()

  // Même nom, même jour, mais une autre séance : elle reste à enregistrer.
  await putBack('22222222-2222-4222-8222-222222222222')
  await page.reload()
  await expect(banner(page)).toBeVisible()
  await page.getByRole('button', { name: 'Relire et enregistrer' }).click()
  await saveButton(page).click()
  await expect(page).toHaveURL(/\/workouts$/)
  await expect.poll(() => account.rows('workouts').length).toBe(2)
  await expect(banner(page)).toHaveCount(0)
})

test('chaque écran vide montre son Mipop, même sans réseau', async ({ page, account }) => {
  const mipop = (file: string) => page.locator(`img[src="/mipops/sport/${file}.svg"]`)
  await page.goto('/workouts')
  await expect(page.getByRole('heading', { name: 'Votre première séance, même courte, commence ici' })).toBeVisible()
  await expect(mipop('turbo-base')).toBeVisible()
  await expect(page.locator('.mipop')).toHaveCount(1)

  // Le planning n'a pas encore été ouvert : son dessin a été gardé d'avance.
  await waitForOfflineCopy(page, 'WorkoutsPage')
  await expect
    .poll(() => page.evaluate(async () => Boolean(await caches.match('/mipops/sport/flemme-base.svg'))), { timeout: 20_000 })
    .toBe(true)
  await setOffline(page, account, true)
  await page.goto('/planning')
  await mipop('flemme-base').scrollIntoViewIfNeeded()
  await expect.poll(() => mipop('flemme-base').evaluate((image: HTMLImageElement) => image.naturalWidth)).toBeGreaterThan(0)
  await setOffline(page, account, false)
})

test('une séance manquée reste neutre, sans Mipop', async ({ page, account }) => {
  account.tables.planned_workouts = [
    { id: crypto.randomUUID(), user_id: USER_ID, title: 'Jambes', category: 'musculation', date: '2026-01-05', duration_minutes: 45, intensity: 'Moyenne', notes: '', status: 'planned' },
  ]
  await page.goto('/planning')
  await expect(page.getByText('Rien de prévu', { exact: true })).toBeVisible()
  await expect(page.getByText('Ajoutez une séance pour garder le rythme.')).toBeVisible()
  await expect(page.locator('.mipop')).toHaveCount(0)
})

/** Répond à l'inscription et à la connexion, et garde ce qui a été envoyé. */
async function answerAuth(page: Page, account: { session: unknown }) {
  const sent: Record<string, unknown>[] = []
  await page.route(/\/auth\/v1\/(signup|token)/, async (route) => {
    const body = route.request().postDataJSON() as Record<string, unknown> | null
    const isSignUp = route.request().url().includes('/signup')
    if (isSignUp && body) sent.push(body)
    await route.fulfill({
      status: 200, contentType: 'application/json', headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*' },
      // Inscription : l'adresse reste à confirmer, comme sur la vraie base.
      body: JSON.stringify(isSignUp ? { id: USER_ID, aud: 'authenticated', email: 'julie@exemple.fr', identities: [{ id: '1' }] } : account.session),
    })
  })
  return sent
}

test('aucun compte ne se crée sans accepter les conditions', async ({ page, account }) => {
  await page.addInitScript(() => window.localStorage.clear())
  const sent = await answerAuth(page, account)
  await page.goto('/auth?inscription')
  const terms = page.getByRole('checkbox', { name: /J’accepte les conditions d’utilisation et la politique de confidentialité/ })
  const create = page.locator('form button[type=submit]')
  for (const [name, href] of [['conditions d’utilisation', 'https://lescarnets.app/#cgu'], ['politique de confidentialité', 'https://lescarnets.app/#confidentialite']]) {
    const link = page.locator('form').getByRole('link', { name })
    await expect(link).toHaveAttribute('href', href)
    await expect(link).toHaveAttribute('target', '_blank')
  }
  await page.locator('input[autocomplete="nickname"]').fill('Julie')
  await page.locator('input[type=email]').fill('julie@exemple.fr')
  const password = page.getByPlaceholder('Minimum 6 caractères')
  await password.fill('secret1')

  await expect(terms).not.toBeChecked()
  await expect(create).toBeDisabled()
  await password.press('Enter')
  // Même en forçant l'envoi du formulaire, rien ne part.
  await page.locator('form').evaluate((form) => form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })))
  await expect(page.getByText(/^Acceptez les conditions d’utilisation/)).toBeVisible()
  expect(sent).toEqual([])

  await terms.check()
  await create.click()
  await expect(page.getByText(/^Compte créé/)).toBeVisible()
  expect(sent).toHaveLength(1)
  expect(sent[0].data).toMatchObject({ terms_version: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/) })
})

for (const width of [375, 1440]) {
  test(`une page réservée dit pourquoi, puis on y revient après connexion (${width} px)`, async ({ page, account }) => {
    await page.setViewportSize({ width, height: 844 })
    await page.addInitScript(() => window.localStorage.clear())
    await answerAuth(page, account)
    await page.goto('/profile')
    await expect(page.getByRole('heading', { name: 'Créez votre carnet pour choisir votre pseudo et votre photo' })).toBeVisible()
    const signUp = page.locator('main').getByRole('link', { name: 'Créer mon carnet' })
    const signIn = page.locator('main').getByRole('link', { name: 'J’ai déjà un compte' })
    await expect(signUp).toBeInViewport({ ratio: 1 })
    await expect(signIn).toBeInViewport({ ratio: 1 })
    const [a, b] = [await signUp.boundingBox(), await signIn.boundingBox()]
    expect([a?.width, a?.height]).toEqual([b?.width, b?.height])
    expect(await signUp.getAttribute('class')).toBe(await signIn.getAttribute('class'))

    await signUp.click()
    await expect(page.locator('input[autocomplete="new-password"]')).toBeVisible()
    await page.goto('/profile')
    await signIn.click()
    await page.locator('input[type=email]').fill('julie@exemple.fr')
    await page.locator('input[autocomplete="current-password"]').fill('secret1')
    await page.locator('form button[type=submit]').click()
    await expect(page).toHaveURL(/\/profile$/)
    await expect(page.getByRole('heading', { name: 'Créez votre carnet pour choisir votre pseudo et votre photo' })).toHaveCount(0)
    await expect(page.locator('main h1:visible').first()).toBeVisible()
  })
}

test('« Supprimer la séance » s’utilise entièrement au clavier', async ({ page, account }) => {
  const workout = (id: string, title: string): Row => ({
    id: `${id.repeat(8)}-1111-4111-8111-111111111111`,
    user_id: USER_ID,
    title,
    sport: 'course',
    date: new Date().toISOString().slice(0, 10),
    duration_minutes: 30,
    intensity: 'Moyenne',
    feeling: 'Bon',
    progress: 'stable',
    details: {},
  })
  account.tables.workouts = [workout('3', 'Footing du matin'), workout('4', 'Fractionné')]
  await page.goto('/workouts')
  const buttons = page.getByRole('button', { name: /^Supprimer/ }).filter({ visible: true })
  await expect(buttons).toHaveCount(2)
  await buttons.first().press('Enter')
  await expectKeyboardDialog(page, 'Supprimer la séance', 'Annuler')
  // Le bouton choisi se voit : contour bleu, pas le trait du navigateur.
  await expect(page.getByRole('dialog').locator(':focus')).toHaveCSS('outline-style', 'solid')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(buttons.first()).toBeFocused()

  // Entrée sur « Annuler » ne supprime rien.
  await page.keyboard.press('Enter')
  await expect(page.getByRole('dialog').getByRole('button', { name: 'Annuler' })).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(buttons.first()).toBeFocused()
  expect(account.rows('workouts')).toHaveLength(2)

  // Séance supprimée : son bouton a disparu, le titre de la page reprend le focus.
  await page.keyboard.press('Enter')
  await page.keyboard.press('Tab')
  await page.keyboard.press('Enter')
  await expect.poll(() => account.rows('workouts').length).toBe(1)
  await expect(buttons).toHaveCount(1)
  await expect(page.locator('h1').filter({ visible: true }).first()).toBeFocused()

  const menu = page.getByRole('button', { name: /menu/i }).filter({ visible: true }).first()
  await menu.press('Enter')
  await expectKeyboardDialog(page, 'Menu', 'Fermer le menu')
  await page.keyboard.press('Escape')
  await expect(menu).toBeFocused()
})

test('la formule des calories se choisit, se retire, et change les chiffres', async ({ page, account }) => {
  account.tables.health_profiles = [{ user_id: USER_ID, height_cm: 175, weight_kg: 70, age: 25, activity_level: 'modere', main_goal: 'bien-etre', goal_weight_kg: null, calorie_formula: null }]
  await page.goto('/body')
  const formula = page.getByLabel(/^Formule utilisée pour l’estimation/)
  const upkeep = page.getByText('Maintien (TDEE)').locator('../..')
  await expect(formula).toHaveValue('')
  await expect(upkeep).toContainText(/2\s337 à 2\s594\skcal/)
  for (const [choice, kcal] of [['femme', /(?<!à )2\s337\skcal/], ['homme', /(?<!à )2\s594\skcal/]] as const) {
    await formula.selectOption(choice)
    await expect(upkeep).toContainText(kcal)
    await expect.poll(() => account.rows('health_profiles')[0].calorie_formula).toBe(choice)
  }
  await page.reload()
  await expect(formula).toHaveValue('homme')
  await expect(page.getByText(/Ces chiffres restent indicatifs/)).toBeVisible()
  await formula.selectOption('')
  await expect(upkeep).toContainText('à')
  await expect.poll(() => account.rows('health_profiles')[0].calorie_formula).toBe(null)
  // Seul ce champ est parti : le reste du profil n'a pas bougé.
  expect(account.rows('health_profiles')[0]).toMatchObject({ height_cm: 175, weight_kg: 70, age: 25 })
})
