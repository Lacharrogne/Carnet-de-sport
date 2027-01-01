/**
 * Départ d'une séance depuis un modèle : charges proposées et valeurs de la
 * séance une fois les réglages faits. Pur et testé.
 */
import { cleanWorkoutDetails, getInitialDetails } from '../components/workout-form/workoutFormHelpers'
import { getLastPerformance, overloadStep, type LastPerformance } from '../services/progressiveOverloadService'
import type { StrengthExercise, Workout, WorkoutDetails, WorkoutFormValues } from '../types/workout'
import type { WorkoutTemplate } from '../types/workoutTemplate'
import { formatAssistance, lessAssistance } from './assistance'
import { formatDurationInput, parseDuration } from './numberInput'
import { firstNumberIn, frenchNumber } from './sliderValues'
import { paceToSave } from './sportSliders'

export type TemplateSettings = { duration: string; details: WorkoutDetails }

/** Réglages de départ : ceux du modèle, une charge vide reprend la dernière fois. */
export function settingsFromTemplate(template: WorkoutTemplate, workouts: Workout[]): TemplateSettings {
  const { payload, category } = template
  const details = getInitialDetails({ ...payload, category })
  return {
    duration: payload.duration > 0 ? formatDurationInput(payload.duration) : '',
    details: {
      ...details,
      ...(details.strengthExercises
        ? {
            strengthExercises: details.strengthExercises.map((exercise) => {
              const last = exercise.weight.trim() ? null : getLastPerformance(workouts, exercise.name)
              return last && last.weight > 0 ? { ...exercise, weight: frenchNumber(last.weight) } : exercise
            }),
          }
        : {}),
    },
  }
}

export type MainField = 'weight' | 'reps'

/** Ce qui fait progresser sur l'exercice : la charge, ou les reps au poids du corps. */
export function mainField(exercise: StrengthExercise, last: LastPerformance | null): MainField {
  if (last && last.weight > 0) return 'weight'
  const weight = exercise.weight.trim()
  if (weight) return firstNumberIn(weight) ? 'weight' : 'reps'
  return last ? 'reps' : 'weight'
}

export type AdjustSuggestion = { label: string; field: MainField; value: string }

/** Deux propositions d'après la dernière séance : refaire pareil, ou un cran de plus (un cran d'aide en moins sur une machine à assistance). */
export function adjustSuggestions(last: LastPerformance | null): AdjustSuggestion[] {
  if (!last) return []
  if (last.weight > 0 && last.assisted) {
    const less = lessAssistance(last.weight)
    return [
      { label: `Comme la dernière fois\u00a0: ${formatAssistance(last.weight)}`, field: 'weight', value: frenchNumber(last.weight) },
      {
        label: less === 0 ? 'Essayer sans aide' : `${frenchNumber(last.weight - less)} kg de moins\u00a0: ${formatAssistance(less)}`,
        field: 'weight',
        value: frenchNumber(less),
      },
    ]
  }
  if (last.weight > 0) {
    const step = overloadStep(last.weight)
    const more = frenchNumber(last.weight + step)
    return [
      { label: `Comme la dernière fois\u00a0: ${frenchNumber(last.weight)} kg`, field: 'weight', value: frenchNumber(last.weight) },
      { label: `+${frenchNumber(step)} kg\u00a0: ${more} kg`, field: 'weight', value: more },
    ]
  }
  if (last.reps <= 0) return []
  return [
    { label: `Comme la dernière fois\u00a0: ${last.reps} reps`, field: 'reps', value: String(last.reps) },
    { label: `+1 rep\u00a0: ${last.reps + 1} reps`, field: 'reps', value: String(last.reps + 1) },
  ]
}

/** La valeur proposée est-elle déjà celle de l'exercice ? (« 72.5 » = « 72,5 kg ») */
export function isSuggestionActive(exercise: StrengthExercise, suggestion: AdjustSuggestion): boolean {
  const current = exercise[suggestion.field]
  // « 8-10 » est une fourchette, pas 8 reps.
  if (/\d\s*[-–/à]\s*\d/.test(current)) return false
  return firstNumberIn(current) === firstNumberIn(suggestion.value)
}

/** Séance du jour (ou contenu du modèle, sans date) avec les réglages choisis. */
export function valuesFromSettings(
  template: WorkoutTemplate,
  settings: TemplateSettings,
  dateKey: string,
): WorkoutFormValues {
  const { payload, category } = template
  const minutes = parseDuration(settings.duration)
  return {
    ...payload,
    title: payload.title?.trim() || template.name,
    category,
    date: dateKey,
    duration: minutes ?? 0,
    details: cleanWorkoutDetails(category, {
      ...settings.details,
      pace: paceToSave(category, settings.details, minutes),
    }),
  }
}

/** Les réglages diffèrent-ils de ce que contient le modèle ? */
export function settingsChanged(template: WorkoutTemplate, settings: TemplateSettings): boolean {
  const content = (value: TemplateSettings) => {
    const { duration, details } = valuesFromSettings(template, value, '')
    return JSON.stringify([duration, details ?? null])
  }
  return content(settingsFromTemplate(template, [])) !== content(settings)
}
