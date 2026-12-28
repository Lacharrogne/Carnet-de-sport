import { parseDuration } from './numberInput'

export type WorkoutField = 'title' | 'date' | 'duration'
export type WorkoutErrors = Partial<Record<WorkoutField, string>>

type Checked = { title: string; date: string; duration: string; today: string; isTemplate: boolean }

/** Tout ce qui empêche d'enregistrer, en une fois. Objet vide : le formulaire peut partir. */
export function findWorkoutErrors({ title, date, duration, today, isTemplate }: Checked): WorkoutErrors {
  const errors: WorkoutErrors = {}

  if (!title.trim()) errors.title = isTemplate ? 'Donne un nom à ton modèle.' : 'Donne un nom à ta séance.'

  if (!isTemplate) {
    if (!date) errors.date = 'Choisis la date de ta séance.'
    else if (date > today) {
      errors.date = 'Cette date n’est pas encore arrivée. Pour une séance à venir, passe par le planning.'
    }
  }

  // Pour un modèle, la durée prévue est facultative.
  if (!isTemplate || duration.trim()) {
    const minutes = parseDuration(duration)
    if (minutes === undefined || minutes <= 0) {
      errors.duration = 'Ajoute une durée, par exemple 45, 27:58 ou 27,5 minutes.'
    }
  }

  return errors
}

/** Premier champ à corriger, dans l'ordre de l'écran. */
export const firstWorkoutError = (errors: WorkoutErrors): WorkoutField | undefined =>
  (['title', 'date', 'duration'] as const).find((field) => errors[field])
