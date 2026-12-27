import type { SportCategoryId, StrengthExercise, Workout } from '../types/workout'
import type { WorkoutTemplate } from '../types/workoutTemplate'
import { normalizeExerciseName } from './exercisePicker'
import { isFromTemplate, lastSessionOf } from './templateProgress'

/** Séances à lancer d'un toucher, sur l'accueil et la séance en direct. Pur et testé. */
export type StartChoice = {
  key: string
  title: string
  category: SportCategoryId
  exercises: StrengthExercise[]
  /** Absent quand on repart d'une séance passée qui n'a pas de modèle. */
  template?: WorkoutTemplate
  /** Dernière fois ; absente pour un modèle jamais fait. */
  lastDate?: string
}

/** Au-delà, la séance n'est plus dans la rotation du moment. */
const ROTATION_DAYS = 45

const named = (exercises: StrengthExercise[] | undefined) => (exercises ?? []).filter((exercise) => exercise.name.trim())
const daysSince = (date: string, today: string) => Math.round((Date.parse(today) - Date.parse(date)) / 86_400_000)

/**
 * Sans doublon par nom. Un modèle passe toujours avant la dernière séance du
 * même nom : une séance écourtée un jour de fatigue ne doit pas devenir le
 * nouveau point de départ. D'abord la rotation du moment, la séance faite il y
 * a le plus longtemps en tête, puis les modèles jamais faits, puis le reste.
 */
export function buildStartChoices(
  workouts: Workout[],
  templates: WorkoutTemplate[],
  today: string,
  limit = 6,
): StartChoice[] {
  const seen = new Set<string>()
  const isNew = (title: string, category: string) => {
    const key = `${category}|${normalizeExerciseName(title)}`
    if (!title.trim() || seen.has(key)) return false
    seen.add(key)
    return true
  }

  const choices: StartChoice[] = []
  for (const template of templates) {
    const exercises = named(template.payload.details?.strengthExercises)
    if (template.category === 'musculation' && exercises.length === 0) continue
    if (!isNew(template.name, template.category)) continue
    choices.push({
      key: `t-${template.id}`,
      title: template.name.trim(),
      category: template.category,
      exercises,
      template,
      lastDate: lastSessionOf(template, workouts)?.date,
    })
  }

  const past = [...workouts].sort((a, b) => b.date.localeCompare(a.date))
  for (const workout of past) {
    const exercises = named(workout.details?.strengthExercises)
    if (exercises.length === 0 || templates.some((template) => isFromTemplate(workout, template))) continue
    if (!isNew(workout.title, workout.category)) continue
    choices.push({
      key: `w-${workout.id}`,
      title: workout.title.trim(),
      category: workout.category,
      exercises,
      lastDate: workout.date,
    })
  }

  const rank = ({ template, lastDate }: StartChoice) => {
    if (!lastDate) return 2
    if (daysSince(lastDate, today) > ROTATION_DAYS) return 3
    return template ? 0 : 1
  }
  return choices
    .sort((a, b) => {
      const byRank = rank(a) - rank(b)
      if (byRank !== 0) return byRank
      const byDate = (a.lastDate ?? '').localeCompare(b.lastDate ?? '')
      return rank(a) === 3 ? -byDate : byDate
    })
    .slice(0, limit)
}

/** « Aujourd'hui », « Hier », « Il y a 5 jours », puis la date. */
export function lastTimeLabel(date: string | undefined, today: string): string {
  if (!date) return 'Jamais faite'
  const days = daysSince(date, today)
  if (days <= 0) return 'Aujourd’hui'
  if (days === 1) return 'Hier'
  if (days <= 13) return `Il y a ${days} jours`
  return new Date(`${date}T00:00:00`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })
}
