import type { StrengthExercise } from '../types/workout'
import { parseDuration } from './numberInput'

export type WorkoutField = 'title' | 'date' | 'duration'
export type WorkoutErrors = Partial<Record<WorkoutField, string>>

/** « planned » : séance prévue, dont la date peut être à venir. */
export type FormKind = 'workout' | 'template' | 'planned'

type Checked = { title: string; date: string; duration: string; today: string; kind: FormKind }

/** Tout ce qui empêche d'enregistrer, en une fois. Objet vide : le formulaire peut partir. */
export function findWorkoutErrors({ title, date, duration, today, kind }: Checked): WorkoutErrors {
  const errors: WorkoutErrors = {}

  if (!title.trim()) errors.title = kind === 'template' ? 'Donnez un nom à votre modèle.' : 'Donnez un nom à votre séance.'

  if (kind !== 'template') {
    if (!date) errors.date = 'Choisissez la date de votre séance.'
    else if (kind === 'workout' && date > today) {
      errors.date = 'Cette date n’est pas encore arrivée. Pour une séance à venir, passez par le planning.'
    }
  }

  // Pour un modèle, la durée prévue est facultative.
  if (kind !== 'template' || duration.trim()) {
    const minutes = parseDuration(duration)
    if (minutes === undefined || minutes <= 0) {
      errors.duration = 'Ajoutez une durée, par exemple 45, 27:58 ou 27,5 minutes.'
    }
  }

  return errors
}

/** Premier champ à corriger, dans l'ordre de l'écran. */
export const firstWorkoutError = (errors: WorkoutErrors): WorkoutField | undefined =>
  (['title', 'date', 'duration'] as const).find((field) => errors[field])

/**
 * Exercices sans séries, répétitions ni charge. Ce n'est pas une erreur : la
 * séance s'enregistre quand même, mais ils ne compteront pas dans les progrès.
 */
export function describeEmptyExercises(exercises: StrengthExercise[] | undefined): string | null {
  const names = (exercises ?? [])
    .filter((exercise) => exercise.name.trim() && ![exercise.sets, exercise.reps, exercise.weight].some((field) => field.trim()))
    .map((exercise) => exercise.name.trim())
  if (names.length === 0) return null
  return `Sans séries, répétitions ni charge\u00a0: ${names.join(', ')}. Vous pouvez enregistrer quand même, mais ${
    names.length > 1 ? 'ces exercices ne compteront' : 'cet exercice ne comptera'
  } pas dans vos progrès.`
}
