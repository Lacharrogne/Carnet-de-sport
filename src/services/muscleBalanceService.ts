import { normalizeExerciseName } from '../lib/exercisePicker'
import { EXERCISE_GROUPS, FULL_BODY_ZONE } from '../data/exerciseLibrary'
import { parseSportNumber } from '../lib/sportNumbers'
import type { Workout } from '../types/workout'

export type MuscleZoneStat = {
  zone: string
  sets: number
  volume: number
  /** Nombre de séances où la zone a été travaillée. */
  sessions: number
}

export type MuscleBalance = {
  zones: MuscleZoneStat[]
  totalVolume: number
  /** Zones de la bibliothèque jamais travaillées (négligées). */
  neglected: string[]
}

// Index nom d'exercice (sans accents ni majuscules) → zone musculaire.
const ZONE_BY_EXERCISE = new Map<string, string>()
for (const group of EXERCISE_GROUPS) {
  for (const exercise of group.exercises) {
    ZONE_BY_EXERCISE.set(normalizeExerciseName(exercise), group.zone)
  }
}

// Les mouvements « corps entier » ne ciblent pas une zone : jamais signalés
// comme négligés.
const ALL_ZONES = EXERCISE_GROUPS.map((group) => group.zone).filter(
  (zone) => zone !== FULL_BODY_ZONE,
)

const LINK_WORDS = new Set(['a', 'au', 'aux', 'la', 'le', 'les', 'de', 'du', 'des', 'd', 'l', 'en', 'sur', 'avec', 'et'])
const nameWords = (name: string) =>
  normalizeExerciseName(name)
    .split(/[^a-z0-9]+/)
    .filter((word) => word && !LINK_WORDS.has(word))
    .map((word) => (word.length > 3 ? word.replace(/[sx]$/, '') : word))
const LIBRARY_WORDS = [...ZONE_BY_EXERCISE].map(([name, zone]) => ({ words: nameWords(name), zone }))

/**
 * Zone d'un exercice : son nom exact, une zone écrite dans le nom (« curl
 * biceps », « machine dos »), sinon le nom de la bibliothèque qui partage le
 * plus de mots avec lui, à commencer par le premier (« Curl » n'est pas un
 * « Leg curl »). Rien en commun : aucune zone, plutôt qu'une fausse.
 */
export function zoneForName(name: string): string | null {
  const exact = ZONE_BY_EXERCISE.get(normalizeExerciseName(name))
  if (exact) return exact

  const words = nameWords(name)
  if (words.length === 0) return null
  const named = ALL_ZONES.find((zone) => nameWords(zone).every((word) => words.includes(word)))
  if (named) return named

  let best: { score: number; zone: string } | null = null
  for (const candidate of LIBRARY_WORDS) {
    const shared = candidate.words.filter((word) => words.includes(word)).length
    // Sans le mot principal de l'un dans l'autre, « barre » suffirait à tout confondre.
    if (shared === 0 || !(words.includes(candidate.words[0]) || candidate.words.includes(words[0]))) continue
    const score =
      shared * 10 + (candidate.words[0] === words[0] ? 5 : 0) - (candidate.words.length - shared) - (words.length - shared)
    if (!best || score > best.score) best = { score, zone: candidate.zone }
  }
  return best?.zone ?? null
}

/**
 * Répartition du travail de musculation par zone musculaire, à partir des noms
 * d'exercices enregistrés (rapprochés de la bibliothèque). Sert à repérer les
 * déséquilibres et les zones négligées.
 */
export function getMuscleBalance(workouts: Workout[]): MuscleBalance {
  const byZone = new Map<string, MuscleZoneStat>()

  for (const workout of workouts) {
    if (workout.category !== 'musculation') {
      continue
    }

    const seenZones = new Set<string>()

    for (const exercise of workout.details?.strengthExercises ?? []) {
      const zone = zoneForName(exercise.name ?? '')
      if (!zone) {
        continue
      }

      const sets = parseSportNumber(exercise.sets)
      const reps = parseSportNumber(exercise.reps)
      const weight = parseSportNumber(exercise.weight)

      const stat = byZone.get(zone) ?? {
        zone,
        sets: 0,
        volume: 0,
        sessions: 0,
      }

      stat.sets += sets
      stat.volume += sets * reps * weight

      if (!seenZones.has(zone)) {
        stat.sessions += 1
        seenZones.add(zone)
      }

      byZone.set(zone, stat)
    }
  }

  const zones = Array.from(byZone.values()).sort((a, b) => b.sets - a.sets)
  const totalVolume = zones.reduce((total, zone) => total + zone.volume, 0)
  const neglected = ALL_ZONES.filter((zone) => !byZone.has(zone))

  return { zones, totalVolume, neglected }
}
