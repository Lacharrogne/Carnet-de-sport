import type { StrengthExercise } from '../types/workout'
import { displayLoad, isAssisted } from './assistance'

/**
 * Résumé d'une ligne d'un exercice de musculation, pour la liste repliée
 * du formulaire : « 4 × 8 · 70 kg · repos 2 min ».
 * Les champs vides sont simplement omis ; une charge sans unité reçoit « kg ».
 */
export function summarizeExercise(exercise: StrengthExercise): string {
  const parts: string[] = []
  const sets = exercise.sets.trim()
  const reps = exercise.reps.trim()
  const weight = exercise.weight.trim()
  const rest = exercise.rest.trim()

  if (sets && reps) {
    parts.push(`${sets} × ${reps}`)
  } else if (sets) {
    parts.push(`${sets} série${sets === '1' ? '' : 's'}`)
  } else if (reps) {
    parts.push(`${reps} reps`)
  }

  if (weight && isAssisted(exercise.name)) {
    parts.push(displayLoad(exercise))
  } else if (weight) {
    parts.push(/^[\d.,\s]+$/.test(weight) ? `${weight} kg` : weight)
  }

  if (rest) {
    parts.push(`repos ${rest}`)
  }

  return parts.join(' · ')
}
