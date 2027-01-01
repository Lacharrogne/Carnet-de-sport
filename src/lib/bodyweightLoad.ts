import type { BodyWeightEntry } from '../types/bodyWeight'
import type { StrengthExercise, Workout } from '../types/workout'
import { isAssisted } from './assistance'
import { normalizeExerciseName } from './exercisePicker'
import { firstNumberIn, frenchNumber } from './sliderValues'

/**
 * Exercices au poids du corps : part du poids corporel réellement soulevée.
 * Valeurs usuelles des mesures sur plateforme de force (pompes ≈ 64 %,
 * inclinées ≈ 50 %, déclinées ≈ 70 %, tractions et dips ≈ tout le corps).
 * Seuls les exercices où l'on soulève son corps sont listés : un squat ou des
 * fentes notés « 20 kg » parlent des haltères, on n'y ajoute rien.
 */
export const BODYWEIGHT_SHARE: Record<string, number> = {
  Pompes: 0.64,
  'Pompes inclinées': 0.5,
  'Pompes déclinées': 0.7,
  'Pompes diamant': 0.64,
  'Pompes piquées': 0.7,
  'Pompes en poirier': 0.9,
  Dips: 0.95,
  'Dips assistés': 0.95,
  'Dips triceps': 0.6,
  Tractions: 1,
  'Tractions assistées': 1,
  'Tractions supination': 1,
  'Tractions australiennes': 0.55,
  'Pistol squat': 0.85,
}

const SHARE_BY_NAME = new Map(
  Object.entries(BODYWEIGHT_SHARE).map(([name, share]) => [normalizeExerciseName(name), share]),
)

/** Part du poids du corps soulevée pour cet exercice, ou `null` s'il n'est pas au poids du corps. */
export function bodyweightShare(exerciseName: string): number | null {
  return SHARE_BY_NAME.get(normalizeExerciseName(exerciseName)) ?? null
}

/**
 * Poids de la personne le jour d'une séance : dernière pesée faite ce jour-là
 * ou avant ; à défaut la première pesée connue ; à défaut le poids du profil.
 * 0 si rien n'est connu.
 */
export function bodyWeightOn(date: string, entries: BodyWeightEntry[], fallback: number): number {
  const valid = entries.filter((entry) => entry.weight > 0).sort((a, b) => a.date.localeCompare(b.date))
  const before = valid.filter((entry) => entry.date <= date)
  if (before.length > 0) return before[before.length - 1].weight
  if (valid.length > 0) return valid[0].weight
  return fallback > 0 ? fallback : 0
}

/**
 * Charge réellement soulevée : pour un exercice au poids du corps, la part du
 * poids corporel plus le lest éventuel (« 10 » = 10 kg de lest ; vide,
 * « 0 » ou « Poids du corps » = sans lest). Sur une machine à assistance, le
 * poids noté s'enlève au lieu de s'ajouter. Sinon, la charge notée.
 */
export function effectiveLoad(exerciseName: string, weightText: string, bodyWeight: number): number {
  const noted = /poids du corps|pdc/i.test(weightText) ? 0 : firstNumberIn(weightText) ?? 0
  const share = bodyweightShare(exerciseName)
  if (isAssisted(exerciseName)) return Math.max(0, Math.round((bodyWeight * (share ?? 1) - noted) * 10) / 10)
  if (share === null || bodyWeight <= 0) return noted
  return Math.round((bodyWeight * share + noted) * 10) / 10
}

function withLoad(exercise: StrengthExercise, bodyWeight: number): StrengthExercise {
  if (isAssisted(exercise.name)) {
    // Sans pesée ou sans aide notée, pas de charge : l'aide ne doit jamais passer pour un record.
    const load = exercise.weight.trim() ? effectiveLoad(exercise.name, exercise.weight, bodyWeight) : 0
    return { ...exercise, weight: load > 0 ? frenchNumber(load) : '' }
  }
  if (bodyweightShare(exercise.name) === null || bodyWeight <= 0) return exercise
  return { ...exercise, weight: frenchNumber(effectiveLoad(exercise.name, exercise.weight, bodyWeight)) }
}

/** « ≈ 70 kg avec votre poids » quand la charge réelle diffère de la charge notée. */
export function bodyweightHint(noted: StrengthExercise, loaded: StrengthExercise | undefined): string | null {
  if (!loaded || loaded.weight === noted.weight) return null
  if (isAssisted(noted.name)) return loaded.weight ? `≈ ${loaded.weight} kg soulevés` : null
  return `≈ ${loaded.weight} kg avec votre poids`
}

/**
 * Copie d'une séance où les exercices au poids du corps portent leur charge
 * réelle, pour les calculs (volume, records, progression). Ne sert qu'à
 * l'affichage des statistiques : jamais enregistrée, jamais utilisée pour
 * préremplir un formulaire.
 */
export function withBodyweightLoads(workout: Workout, entries: BodyWeightEntry[], fallback: number): Workout {
  const exercises = workout.details?.strengthExercises
  if (!exercises || exercises.length === 0) return workout
  if (!exercises.some((exercise) => bodyweightShare(exercise.name) !== null)) return workout
  const bodyWeight = bodyWeightOn(workout.date, entries, fallback)
  if (bodyWeight <= 0 && !exercises.some((exercise) => isAssisted(exercise.name))) return workout
  return {
    ...workout,
    details: { ...workout.details, strengthExercises: exercises.map((exercise) => withLoad(exercise, bodyWeight)) },
  }
}
