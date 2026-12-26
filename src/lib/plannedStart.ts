import type { PlannedWorkout } from '../types/plannedWorkout'
import type { Workout, WorkoutDetails, WorkoutFormValues } from '../types/workout'
import type { WorkoutTemplate } from '../types/workoutTemplate'
import { normalizeExerciseName } from './exercisePicker'

/**
 * Commencer une séance prévue, et la retirer du planning une fois faite. Pur
 * et testé.
 */
const sameSession = (
  a: { title: string; category: string },
  b: { title: string; category: string },
) => a.category === b.category && normalizeExerciseName(a.title) === normalizeExerciseName(b.title)

function hasContent(details: WorkoutDetails | undefined) {
  return Object.values(details ?? {}).some((value) =>
    Array.isArray(value)
      ? value.some((item) => typeof item === 'object' && item && 'name' in item && String(item.name).trim())
      : String(value ?? '').trim() !== '',
  )
}

/**
 * Point de départ de la séance : ce qui a été préparé dans le planning, sinon
 * le modèle du même nom, sinon la dernière séance de ce nom.
 */
export function templateFromPlanned(
  planned: PlannedWorkout,
  templates: WorkoutTemplate[],
  workouts: Workout[],
): WorkoutTemplate {
  const details = [
    planned.details,
    templates.find((item) => sameSession({ title: item.name, category: item.category }, planned))?.payload.details,
    [...workouts]
      .sort((a, b) => b.date.localeCompare(a.date))
      .find((item) => sameSession(item, planned) && hasContent(item.details))?.details,
  ].find(hasContent)

  return {
    id: planned.id,
    name: planned.title,
    category: planned.category,
    payload: {
      title: planned.title,
      category: planned.category,
      date: planned.date,
      duration: planned.duration,
      intensity: 'Moyenne',
      feeling: 'Bon',
      notes: planned.objective ? `Objectif prévu : ${planned.objective}` : '',
      improvementIdea: '',
      trend: 'stable',
      details,
    },
  }
}

/**
 * Séance prévue que cette séance faite remplace : celle qui a été commencée,
 * ou, sans l'avoir ouverte, celle du même nom et du même sport ce jour-là.
 */
export function plannedDoneBy(
  list: PlannedWorkout[],
  done: Pick<WorkoutFormValues, 'title' | 'category' | 'date'>,
  plannedId?: string,
): PlannedWorkout | undefined {
  return (
    list.find((item) => item.id === plannedId) ??
    (plannedId ? undefined : list.find((item) => item.date === done.date && sameSession(item, done)))
  )
}
