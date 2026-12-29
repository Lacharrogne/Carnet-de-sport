import { parseDuration } from '../../lib/numberInput'
import { type KeyboardEvent } from 'react'
import { dropComputedPace } from '../../lib/sportSliders'
import type {
  SportCategoryId,
  StrengthExercise,
  Workout,
  WorkoutDetails,
  WorkoutFeeling,
  WorkoutFormValues,
  WorkoutIntensity,
  WorkoutTrend,
} from '../../types/workout'

export type DetailMode =
  | 'strength'
  | 'endurance'
  | 'bike'
  | 'swim'
  | 'mobility'
  | 'climb'
  | 'simple'

export const intensityOptions: WorkoutIntensity[] = ['Facile', 'Moyenne', 'Difficile']

export const feelingOptions: WorkoutFeeling[] = [
  'Très mauvais',
  'Mauvais',
  'Correct',
  'Bon',
  'Excellent',
]

export const trendOptions: { value: WorkoutTrend; label: string; emoji: string }[] = [
  { value: 'first', label: 'Première séance', emoji: '🌱' },
  { value: 'progress', label: 'Progression', emoji: '📈' },
  { value: 'stable', label: 'Stable', emoji: '⚖️' },
  { value: 'regress', label: 'Régression', emoji: '📉' },
  { value: 'record', label: 'Record', emoji: '🔥' },
]

export function getDetailMode(category: SportCategoryId): DetailMode {
  if (category === 'musculation') {
    return 'strength'
  }

  if (
    category === 'course' ||
    category === 'trail' ||
    category === 'marche' ||
    category === 'randonnee'
  ) {
    return 'endurance'
  }

  if (category === 'velo' || category === 'vtt') {
    return 'bike'
  }

  if (category === 'natation') {
    return 'swim'
  }

  if (category === 'hiit' || category === 'yoga') {
    return 'mobility'
  }

  if (category === 'escalade') {
    return 'climb'
  }

  return 'simple'
}

export function createId() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID()
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

export function createEmptyStrengthExercise(): StrengthExercise {
  return {
    id: createId(),
    name: '',
    sets: '',
    reps: '',
    weight: '',
    rest: '',
    notes: '',
  }
}

export function getInitialDetails(initialValues?: WorkoutFormValues): WorkoutDetails {
  const details = initialValues?.details

  if (!details) {
    return {}
  }

  const hasModernStrengthExercises =
    details.strengthExercises && details.strengthExercises.length > 0

  const hasOldStrengthDetails =
    details.exercises || details.sets || details.reps || details.weight

  if (
    initialValues?.category === 'musculation' &&
    !hasModernStrengthExercises &&
    hasOldStrengthDetails
  ) {
    return {
      bodyZones: details.bodyZones,
      strengthExercises: [
        {
          id: createId(),
          name: details.exercises ?? '',
          sets: details.sets ? String(details.sets) : '',
          reps: details.reps ? String(details.reps) : '',
          weight: details.weight ? String(details.weight) : '',
          rest: '',
          notes: '',
        },
      ],
    }
  }

  return dropComputedPace(initialValues.category, details, initialValues.duration)
}

/**
 * Brouillon d'une NOUVELLE séance, sauvegardé au fil de la saisie.
 *
 * Sur mobile, quitter l'app (pour consulter une note, par ex.) puis y revenir
 * recharge souvent la page → l'état React du formulaire est perdu. On persiste
 * donc la saisie en cours dans le téléphone pour la restaurer au retour.
 */
export const WORKOUT_DRAFT_KEY = 'sport-nouvelle-seance-draft'

export type WorkoutDraft = {
  /** Identifiant de la future séance. Absent des brouillons gardés avant décembre 2026. */
  id?: string
  title: string
  category: SportCategoryId
  date: string
  duration: string
  intensity: WorkoutIntensity
  feeling: WorkoutFeeling
  trend: WorkoutTrend
  notes: string
  improvementIdea: string
  details: WorkoutDetails
  /**
   * D'où part la saisie (« titre|catégorie|détails » du modèle ou de la séance
   * prévue, vide pour une séance vierge). Un brouillon n'est repris que si
   * l'on repart de la même origine.
   */
  origin?: string
}

export function loadWorkoutDraft(): WorkoutDraft | null {
  try {
    const raw = localStorage.getItem(WORKOUT_DRAFT_KEY)
    return raw ? (JSON.parse(raw) as WorkoutDraft) : null
  } catch {
    return null
  }
}

export function saveWorkoutDraft(draft: WorkoutDraft) {
  try {
    localStorage.setItem(WORKOUT_DRAFT_KEY, JSON.stringify(draft))
  } catch {
    /* stockage indisponible : on ignore */
  }
}

export function clearWorkoutDraft() {
  try {
    localStorage.removeItem(WORKOUT_DRAFT_KEY)
  } catch {
    /* ignore */
  }
}

/** La séance de ce brouillon est déjà dans la liste (envoyée, ou en attente de réseau). */
export function isDraftListed(draft: WorkoutDraft | null, workouts: { id: string }[]): boolean {
  return Boolean(draft?.id) && workouts.some((workout) => workout.id === draft?.id)
}

/** Le brouillon encore à enregistrer, s'il y en a un. */
export function loadOpenDraft(workouts: { id: string }[]): WorkoutDraft | null {
  const draft = loadWorkoutDraft()
  return isDraftListed(draft, workouts) ? null : draft
}

/** Efface le brouillon si sa séance est réglée. Seul l'identifiant compte, jamais le nom. */
export function clearDraftIf(isSettled: (workoutId: string) => boolean) {
  const id = loadWorkoutDraft()?.id
  if (id && isSettled(id)) clearWorkoutDraft()
}

export function draftHasContent(draft: WorkoutDraft | null): boolean {
  if (!draft) return false
  return Boolean(
    draft.title.trim() ||
      draft.duration.trim() ||
      draft.notes.trim() ||
      draft.improvementIdea.trim() ||
      (draft.details && Object.keys(draft.details).length > 0),
  )
}

/** La saisie en cours contient-elle autre chose que ce qui était prérempli ? */
export function draftDiffers(draft: WorkoutDraft | null, initialValues?: WorkoutFormValues): boolean {
  if (!draft || !draftHasContent(draft)) return false
  if (!initialValues) return true
  const content = (details: WorkoutDetails) =>
    JSON.stringify([
      { ...details, strengthExercises: undefined },
      (details.strengthExercises ?? []).map((exercise) => ({ ...exercise, id: '' })),
    ])
  return (
    draft.title !== initialValues.title ||
    draft.category !== initialValues.category ||
    (parseDuration(draft.duration) ?? 0) !== initialValues.duration ||
    draft.notes !== initialValues.notes ||
    draft.improvementIdea !== initialValues.improvementIdea ||
    content(draft.details) !== content(getInitialDetails(initialValues))
  )
}

export type SportSpecificFieldsProps = {
  category: SportCategoryId
  details: WorkoutDetails
  /** Durée de la séance en minutes, pour calculer l'allure. */
  minutes: number | undefined
  workouts: Workout[]
  onChange: <Key extends keyof WorkoutDetails>(
    key: Key,
    value: WorkoutDetails[Key],
  ) => void
}

export type StrengthExercisesEditorProps = {
  exercises: StrengthExercise[]
  onChange: (exercises: StrengthExercise[]) => void
  /** Historique, pour afficher « Dernière fois » (absent dans le planning). */
  workouts?: Workout[]
}

export type StrengthExerciseField = keyof Omit<StrengthExercise, 'id'>

export const strengthExerciseFieldOrder: StrengthExerciseField[] = [
  'name',
  'sets',
  'reps',
  'weight',
  'rest',
  'notes',
]

export type ExerciseTextFieldProps = {
  label: string
  value: string
  placeholder: string
  inputRef: (node: HTMLInputElement | null) => void
  onChange: (value: string) => void
  onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void
  list?: string
  inputMode?: 'text' | 'numeric' | 'decimal'
  /** Version resserrée (petite étiquette, champ plus bas) pour les listes. */
  compact?: boolean
}

export function cleanWorkoutDetails(
  category: SportCategoryId,
  details: WorkoutDetails,
): WorkoutDetails | undefined {
  const detailMode = getDetailMode(category)
  const cleanedDetails: WorkoutDetails = {}

  const cleanedExercises = details.exercises?.trim()
  const cleanedPace = details.pace?.trim()
  const cleanedSwimmingStyle = details.swimmingStyle?.trim()
  const cleanedBodyZones = details.bodyZones?.trim()

  if (detailMode === 'strength') {
    if (cleanedBodyZones) {
      cleanedDetails.bodyZones = cleanedBodyZones
    }

    const cleanedStrengthExercises = (details.strengthExercises ?? [])
      .map((exercise) => ({
        ...exercise,
        name: exercise.name.trim(),
        sets: exercise.sets.trim(),
        reps: exercise.reps.trim(),
        weight: exercise.weight.trim(),
        rest: exercise.rest.trim(),
        notes: exercise.notes.trim(),
      }))
      .filter((exercise) => {
        return (
          exercise.name ||
          exercise.sets ||
          exercise.reps ||
          exercise.weight ||
          exercise.rest ||
          exercise.notes
        )
      })

    if (cleanedStrengthExercises.length > 0) {
      cleanedDetails.strengthExercises = cleanedStrengthExercises
    }

    return hasWorkoutDetails(cleanedDetails) ? cleanedDetails : undefined
  }

  if (detailMode === 'endurance' || detailMode === 'bike') {
    if (cleanedExercises) cleanedDetails.exercises = cleanedExercises
    if (typeof details.distance === 'number' && details.distance > 0) {
      cleanedDetails.distance = details.distance
    }
    if (cleanedPace) cleanedDetails.pace = cleanedPace
    if (typeof details.elevation === 'number' && details.elevation > 0) {
      cleanedDetails.elevation = details.elevation
    }
    if (cleanedBodyZones) cleanedDetails.bodyZones = cleanedBodyZones

    return hasWorkoutDetails(cleanedDetails) ? cleanedDetails : undefined
  }

  if (detailMode === 'swim') {
    if (cleanedExercises) cleanedDetails.exercises = cleanedExercises
    if (typeof details.distance === 'number' && details.distance > 0) {
      cleanedDetails.distance = details.distance
    }
    if (cleanedSwimmingStyle) {
      cleanedDetails.swimmingStyle = cleanedSwimmingStyle
    }
    if (cleanedPace) cleanedDetails.pace = cleanedPace
    if (cleanedBodyZones) cleanedDetails.bodyZones = cleanedBodyZones

    return hasWorkoutDetails(cleanedDetails) ? cleanedDetails : undefined
  }

  if (detailMode === 'mobility' || detailMode === 'simple') {
    if (cleanedExercises) cleanedDetails.exercises = cleanedExercises
    if (cleanedBodyZones) cleanedDetails.bodyZones = cleanedBodyZones

    return hasWorkoutDetails(cleanedDetails) ? cleanedDetails : undefined
  }

  if (detailMode === 'climb') {
    if (cleanedExercises) cleanedDetails.exercises = cleanedExercises
    if (typeof details.elevation === 'number' && details.elevation > 0) {
      cleanedDetails.elevation = details.elevation
    }
    if (cleanedBodyZones) cleanedDetails.bodyZones = cleanedBodyZones

    return hasWorkoutDetails(cleanedDetails) ? cleanedDetails : undefined
  }

  return hasWorkoutDetails(cleanedDetails) ? cleanedDetails : undefined
}

export function hasWorkoutDetails(details: WorkoutDetails) {
  return Object.values(details).some((value) => {
    if (Array.isArray(value)) {
      return value.length > 0
    }

    return value !== undefined && value !== null && value !== ''
  })
}
