/**
 * Curseurs des sports d'endurance, de l'eau et de la grimpe : plages, crans,
 * repères et allure calculée. L'allure reste du texte en base (« 5:43/km »,
 * « 25 km/h », « 2:00/100 m »). Pur et testé.
 */
import type { SportCategoryId, Workout, WorkoutDetails } from '../types/workout'
import { frenchNumber, type SliderZone } from './sliderValues'
import { parseProgram, type FactKey } from './programText'

export type SliderRange = { min: number; max: number; step: number; resting: number }

type DistanceSetting = SliderRange & {
  /** Seuils « courte » et « moyenne » du sport. */
  zones: readonly [number, number]
}

const DISTANCES: Partial<Record<SportCategoryId, DistanceSetting>> = {
  course: { min: 0.1, max: 25, step: 0.1, resting: 5, zones: [6, 14] },
  trail: { min: 0.1, max: 50, step: 0.1, resting: 12, zones: [12, 28] },
  marche: { min: 0.1, max: 20, step: 0.1, resting: 5, zones: [5, 12] },
  randonnee: { min: 0.1, max: 35, step: 0.1, resting: 12, zones: [9, 18] },
  velo: { min: 0.1, max: 120, step: 0.1, resting: 30, zones: [30, 75] },
  vtt: { min: 0.1, max: 60, step: 0.1, resting: 20, zones: [18, 35] },
  natation: { min: 25, max: 4000, step: 25, resting: 1000, zones: [900, 2000] },
}

const ELEVATIONS: Partial<Record<SportCategoryId, DistanceSetting>> = {
  course: { min: 0, max: 500, step: 1, resting: 50, zones: [60, 200] },
  trail: { min: 0, max: 3000, step: 5, resting: 500, zones: [400, 1200] },
  marche: { min: 0, max: 500, step: 1, resting: 50, zones: [60, 200] },
  randonnee: { min: 0, max: 2000, step: 5, resting: 500, zones: [350, 900] },
  velo: { min: 0, max: 2500, step: 5, resting: 300, zones: [300, 1000] },
  vtt: { min: 0, max: 2000, step: 5, resting: 400, zones: [300, 900] },
  escalade: { min: 0, max: 400, step: 1, resting: 80, zones: [60, 160] },
}

/** Agrandit la plage quand la séance (ou la dernière fois) la dépasse. */
function stretch(range: DistanceSetting, references: readonly (number | null | undefined)[]): DistanceSetting {
  const highest = Math.max(0, ...references.map((value) => value ?? 0))
  if (highest <= range.max) return range
  // Fin de plage ronde : 55 km plutôt que 51.
  const span = range.max / 5
  return { ...range, max: Math.ceil((highest * 1.2) / span) * span }
}

export function distanceRange(category: SportCategoryId, ...references: (number | null | undefined)[]) {
  const range = DISTANCES[category]
  return range ? stretch(range, references) : null
}

export function elevationRange(category: SportCategoryId, ...references: (number | null | undefined)[]) {
  const range = ELEVATIONS[category]
  return range ? stretch(range, references) : null
}

export function distanceZone(value: number, [short, medium]: readonly [number, number]): SliderZone {
  if (value < short) return { label: 'Courte', tone: 'calm' }
  if (value < medium) return { label: 'Moyenne', tone: 'mid' }
  return { label: 'Longue', tone: 'hot' }
}

export function elevationZone(value: number, [flat, hilly]: readonly [number, number]): SliderZone {
  if (value < flat) return { label: 'Plutôt plat', tone: 'calm' }
  if (value < hilly) return { label: 'Vallonné', tone: 'mid' }
  return { label: 'Ça grimpe', tone: 'hot' }
}

export function formatDistance(category: SportCategoryId, value: number): string {
  return category === 'natation'
    ? `${String(Math.round(value)).replace(/\B(?=(\d{3})+$)/g, ' ')} m`
    : `${frenchNumber(value)} km`
}

// ---------------------------------------------------------------------------
// Allure et vitesse
// ---------------------------------------------------------------------------

export type PaceKind = 'per-km' | 'per-100m' | 'speed'

export type PaceSetting = {
  kind: PaceKind
  /** Bornes du curseur ; en secondes, le plus lent d'abord (vers la droite = plus vite). */
  slow: number
  fast: number
  step: number
  resting: number
  zones: readonly [number, number]
}

const PACES: Partial<Record<SportCategoryId, PaceSetting>> = {
  course: { kind: 'per-km', slow: 540, fast: 180, step: 1, resting: 360, zones: [390, 315] },
  trail: { kind: 'per-km', slow: 900, fast: 240, step: 1, resting: 480, zones: [540, 420] },
  marche: { kind: 'per-km', slow: 1200, fast: 480, step: 1, resting: 720, zones: [780, 630] },
  randonnee: { kind: 'per-km', slow: 1500, fast: 600, step: 1, resting: 900, zones: [1080, 840] },
  velo: { kind: 'speed', slow: 8, fast: 45, step: 0.1, resting: 22, zones: [18, 27] },
  vtt: { kind: 'speed', slow: 5, fast: 35, step: 0.1, resting: 14, zones: [12, 18] },
  natation: { kind: 'per-100m', slow: 240, fast: 60, step: 1, resting: 130, zones: [150, 110] },
}

export function paceSetting(category: SportCategoryId): PaceSetting | null {
  return PACES[category] ?? null
}

/** « 5:43/km » → 343 s ; « 5:43 », « 5'43 » et « 6 min/km » aussi ; « 25,5 km/h » → 25.5. */
export function parsePace(text: string | undefined, kind: PaceKind): number | null {
  const value = String(text ?? '').trim()
  if (kind === 'speed') {
    if (/:|\/\s*km\b/i.test(value)) return null
    const speed = Number(value.match(/\d+(?:[.,]\d+)?/)?.[0].replace(',', '.'))
    return speed > 0 ? speed : null
  }
  if (/km\s*\/\s*h/i.test(value)) return null
  // « 6 » tapé seul : 6 minutes.
  if (/^\d{1,2}$/.test(value)) return Number(value) * 60 || null
  const match = value.match(/^(\d{1,2})\s*(?:[:'’h]|min|mn)\s*(\d{1,2})?/i)
  if (!match) return null
  const seconds = Number(match[1]) * 60 + Number(match[2] ?? 0)
  return seconds > 0 ? seconds : null
}

export function formatPace(value: number, kind: PaceKind): string {
  if (kind === 'speed') return `${frenchNumber(Math.round(value * 10) / 10)} km/h`
  const total = Math.round(value)
  const clock = `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`
  return kind === 'per-km' ? `${clock}/km` : `${clock}/100 m`
}

export function paceZone(value: number, { kind, zones: [easy, steady] }: PaceSetting): SliderZone {
  const quicker = (limit: number) => (kind === 'speed' ? value >= limit : value <= limit)
  if (quicker(steady)) return { label: 'Rapide', tone: 'hot' }
  if (quicker(easy)) return { label: 'Soutenue', tone: 'mid' }
  return { label: 'Tranquille', tone: 'calm' }
}

/**
 * Allure obtenue avec la distance et la durée (minutes). `null` s'il manque
 * l'une des deux, ou si le résultat n'a pas de sens (une faute de frappe ne
 * doit pas s'enregistrer comme une allure).
 */
export function computePace(
  category: SportCategoryId,
  distance: number | undefined,
  minutes: number | undefined,
): number | null {
  const setting = paceSetting(category)
  if (!setting || !distance || !minutes || distance <= 0 || minutes <= 0) return null
  const value =
    setting.kind === 'speed'
      ? distance / (minutes / 60)
      : (minutes * 60) / (setting.kind === 'per-km' ? distance : distance / 100)
  const [low, high] = [Math.min(setting.slow, setting.fast), Math.max(setting.slow, setting.fast)]
  return value >= low / 2 && value <= high * 2 ? value : null
}

/** L'allure à enregistrer : celle saisie, sinon celle calculée. */
export function paceToSave(
  category: SportCategoryId,
  details: Pick<WorkoutDetails, 'pace' | 'distance'>,
  minutes: number | undefined,
): string | undefined {
  const typed = details.pace?.trim()
  const setting = paceSetting(category)
  if (typed) {
    // « 6 », « 5:43 » ou « 25,5 » : on ajoute l'unité, sinon la fiche affiche un nombre nu.
    const value = /^[\d.,:'’]+$/.test(typed) && setting ? parsePace(typed, setting.kind) : null
    return value !== null && setting ? formatPace(value, setting.kind) : typed
  }
  const computed = computePace(category, details.distance, minutes)
  return computed !== null && setting ? formatPace(computed, setting.kind) : undefined
}

/**
 * Vide une allure qui ne fait que redire distance ÷ durée : elle redevient
 * « calculée » et suivra la durée si on la corrige.
 */
export function dropComputedPace(
  category: SportCategoryId,
  details: WorkoutDetails,
  minutes: number | undefined,
): WorkoutDetails {
  const setting = paceSetting(category)
  const computed = computePace(category, details.distance, minutes)
  const typed = setting ? parsePace(details.pace, setting.kind) : null
  if (!setting || computed === null || typed === null) return details
  const tolerance = setting.kind === 'speed' ? 0.11 : 1.5
  return Math.abs(typed - computed) <= tolerance ? { ...details, pace: undefined } : details
}

// ---------------------------------------------------------------------------
// Escalade
// ---------------------------------------------------------------------------

export const CLIMB_GRADES = [
  '3', '4a', '4b', '4c', '5a', '5b', '5c', '6a', '6a+', '6b', '6b+', '6c', '6c+',
  '7a', '7a+', '7b', '7b+', '7c', '7c+', '8a', '8a+', '8b', '8b+', '8c',
] as const

export function gradeZone(index: number): SliderZone {
  if (index < CLIMB_GRADES.indexOf('5c')) return { label: 'Accessible', tone: 'calm' }
  if (index < CLIMB_GRADES.indexOf('7a')) return { label: 'Confirmé', tone: 'mid' }
  return { label: 'Très difficile', tone: 'hot' }
}

// ---------------------------------------------------------------------------
// Dernière fois
// ---------------------------------------------------------------------------

const newestFirst = (category: SportCategoryId, workouts: readonly Workout[]) =>
  workouts.filter((workout) => workout.category === category).sort((a, b) => b.date.localeCompare(a.date))

/** Dernière distance ou dernier dénivelé noté dans ce sport. */
export function lastNumber(
  category: SportCategoryId,
  workouts: readonly Workout[],
  key: 'distance' | 'elevation',
): number | null {
  for (const workout of newestFirst(category, workouts)) {
    const value = workout.details?.[key]
    if (value && value > 0) return value
  }
  return null
}

/** Dernier réglage noté dans le programme de ce sport (cotation, tenue…). */
export function lastFact(
  category: SportCategoryId,
  workouts: readonly Workout[],
  key: FactKey,
  known: readonly string[],
): string | null {
  for (const workout of newestFirst(category, workouts)) {
    const fact = parseProgram(workout.details?.exercises, known).facts[key]
    if (fact) return fact
  }
  return null
}
