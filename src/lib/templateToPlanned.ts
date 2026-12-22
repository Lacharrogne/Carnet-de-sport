import type { StrengthExercise, WorkoutDetails } from '../types/workout'
import type { WorkoutTemplate } from '../types/workoutTemplate'
import { getInitialDetails } from '../components/workout-form/workoutFormHelpers'
import { formatDecimal, formatDurationInput } from './numberInput'

/** Valeurs du formulaire de planning, telles que saisies (texte). */
export type PlannedFormFromTemplate = {
  title: string
  category: WorkoutTemplate['category']
  duration: string
  objective: string
  exercises: string
  distance: string
  pace: string
  swimmingStyle: string
  elevation: string
  bodyZones: string
  strengthExercises: StrengthExercise[]
}

/**
 * Pré-remplit une séance prévue à partir d'un modèle : nom, sport, durée,
 * consignes (→ objectif) et détails. La date reste celle choisie dans le
 * planning. Les exercices reçoivent de nouveaux identifiants, pour que deux
 * séances planifiées depuis le même modèle restent indépendantes.
 */
export function plannedFormFromTemplate(
  template: WorkoutTemplate,
  newId: () => string,
): PlannedFormFromTemplate {
  const payload = template.payload
  const details: WorkoutDetails = getInitialDetails(payload)

  return {
    title: template.name,
    category: template.category,
    duration: payload.duration > 0 ? formatDurationInput(payload.duration) : '',
    objective: payload.notes ?? '',
    exercises: details.exercises ?? '',
    distance: formatDecimal(details.distance),
    pace: details.pace ?? '',
    swimmingStyle: details.swimmingStyle ?? '',
    elevation: formatDecimal(details.elevation),
    bodyZones: details.bodyZones ?? '',
    strengthExercises: (details.strengthExercises ?? []).map((exercise) => ({
      id: newId(),
      name: exercise.name ?? '',
      sets: exercise.sets ?? '',
      reps: exercise.reps ?? '',
      weight: exercise.weight ?? '',
      rest: exercise.rest ?? '',
      notes: exercise.notes ?? '',
    })),
  }
}
