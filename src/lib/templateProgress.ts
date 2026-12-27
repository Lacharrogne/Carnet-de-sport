/**
 * Ce qu'une séance faite apporte à son modèle. Seuls les progrès comptent : une
 * charge plus légère, moins de reps, une série ou un exercice sauté un jour de
 * fatigue ne changent jamais le modèle. Pur et testé, sauf la mémoire locale en
 * fin de fichier.
 */
import type { StrengthExercise, Workout } from '../types/workout'
import type { WorkoutTemplate } from '../types/workoutTemplate'
import { displayLoad, isAssisted } from './assistance'
import { normalizeExerciseName } from './exercisePicker'
import { firstNumberIn } from './sliderValues'
import { estimateOneRepMax } from './sportNumbers'

export type ProgressChange = { field: 'sets' | 'reps' | 'weight'; from: string; to: string }

export type ExerciseProgress = {
  /** Exercice du modèle. */
  id: string
  name: string
  changes: ProgressChange[]
  /** Faux quand la nouvelle charge n'a été tenue que sur une minorité de séries. */
  isSure: boolean
}

export type TemplateProgress = {
  template: WorkoutTemplate
  progress: ExerciseProgress[]
  /** Exercices faits en plus : proposés, jamais cochés d'avance. */
  added: StrengthExercise[]
}

const NUMBER = /\d+(?:[.,]\d+)?/
const RANGE = /\d+(?:[.,]\d+)?(?:\s*[-–/à]\s*\d+(?:[.,]\d+)?)?/

/** Haut de la fourchette : dépasser « 8-10 », c'est faire plus de 10. */
function topNumber(text: string): number | null {
  const range = text.match(RANGE)?.[0]
  const last = range?.match(new RegExp(NUMBER, 'g'))?.at(-1)
  return last ? firstNumberIn(last) : null
}

/** Change le nombre et garde le reste du texte : « 10 par jambe » → « 12 par jambe ». */
const withNumber = (text: string, value: string) => (RANGE.test(text) ? text.replace(RANGE, value) : value)

/** Part des séries faites à la charge retenue, lue dans le détail noté par la séance en direct. */
function wasHeldOnMostSets(exercise: StrengthExercise, weight: number): boolean {
  const weights = [...exercise.notes.matchAll(/×\s*(\d+(?:[.,]\d+)?)\s*kg/g)].map((match) => firstNumberIn(match[1]!) ?? 0)
  if (weights.length === 0) return true
  const sets = firstNumberIn(exercise.sets) ?? weights.length
  return weights.filter((value) => value === weight).length * 2 >= sets
}

function compare(base: StrengthExercise, done: StrengthExercise): ExerciseProgress | null {
  const changes: ProgressChange[] = []
  const add = (field: ProgressChange['field'], value: number) =>
    changes.push({ field, from: base[field], to: withNumber(base[field], String(value).replace('.', ',')) })

  const [oldSets, newSets] = [firstNumberIn(base.sets), firstNumberIn(done.sets)]
  const [oldReps, newReps] = [topNumber(base.reps), firstNumberIn(done.reps)]
  const [oldWeight, newWeight] = [firstNumberIn(base.weight), firstNumberIn(done.weight)]
  const assisted = isAssisted(base.name)
  let isSure = true

  const isLighter = assisted
    ? (newWeight ?? 0) > (oldWeight ?? Infinity)
    : (newWeight ?? 0) < (oldWeight ?? 0)
  if (isLighter) return null

  if (newWeight !== null && newWeight !== oldWeight && (newWeight > 0 || assisted)) {
    // Plus lourd mais trois fois moins de reps n'est pas un progrès.
    const isStronger =
      assisted || !oldWeight || !newReps || !oldReps ||
      estimateOneRepMax(newWeight, newReps) > estimateOneRepMax(oldWeight, firstNumberIn(base.reps) ?? oldReps)
    if (!isStronger) return null
    add('weight', newWeight)
    isSure = wasHeldOnMostSets(done, newWeight)
  }

  // Une seule longue série au lieu de trois : pas de quoi relever les reps.
  const hasAllSets = (newSets ?? 0) >= (oldSets ?? 0)
  if (hasAllSets && newReps !== null && newReps > (oldReps ?? 0)) add('reps', newReps)

  const hasAllReps = (newReps ?? 0) >= (firstNumberIn(base.reps) ?? 0)
  if (hasAllReps && newSets !== null && newSets > (oldSets ?? 0)) add('sets', newSets)

  return changes.length > 0 ? { id: base.id, name: base.name.trim(), changes, isSure } : null
}

/** Progrès exercice par exercice, et exercices faits qui n'étaient pas prévus. */
export function findExerciseProgress(base: StrengthExercise[], done: StrengthExercise[]) {
  const left = done.filter((exercise) => exercise.name.trim())
  const progress: ExerciseProgress[] = []
  for (const exercise of base) {
    const target = normalizeExerciseName(exercise.name)
    if (!target) continue
    const index = left.findIndex((item) => normalizeExerciseName(item.name) === target)
    if (index < 0) continue
    const found = compare(exercise, left.splice(index, 1)[0]!)
    if (found) progress.push(found)
  }
  const known = new Set(base.map((exercise) => normalizeExerciseName(exercise.name)))
  return { progress, added: left.filter((exercise) => !known.has(normalizeExerciseName(exercise.name))) }
}

export function withProgress(base: StrengthExercise[], progress: ExerciseProgress[]): StrengthExercise[] {
  return base.map((exercise) => {
    const found = progress.find((item) => item.id === exercise.id)
    if (!found) return exercise
    return { ...exercise, ...Object.fromEntries(found.changes.map(({ field, to }) => [field, to])) }
  })
}

const exercisesOf = (template: WorkoutTemplate) => template.payload.details?.strengthExercises ?? []

/** Le modèle avec les progrès choisis. Tout le reste est gardé tel quel. */
export function applyToTemplate(
  template: WorkoutTemplate,
  progress: ExerciseProgress[],
  added: StrengthExercise[] = [],
): WorkoutTemplate {
  return {
    ...template,
    payload: {
      ...template.payload,
      details: {
        ...template.payload.details,
        strengthExercises: [
          ...withProgress(exercisesOf(template), progress),
          ...added.map((exercise) => ({ ...exercise, notes: '' })),
        ],
      },
    },
  }
}

type Named = { title: string; category: string }

/** Séance et modèle vont ensemble quand ils ont le même nom et le même sport. */
export function isFromTemplate(session: Named, template: WorkoutTemplate): boolean {
  if (session.category !== template.category) return false
  const title = normalizeExerciseName(session.title)
  return [template.name, template.payload.title ?? ''].some((name) => name.trim() && normalizeExerciseName(name) === title)
}

/** Dernière séance faite depuis ce modèle. */
export function lastSessionOf(template: WorkoutTemplate, workouts: Workout[]): Workout | undefined {
  return workouts
    .filter((workout) => isFromTemplate(workout, template))
    .reduce<Workout | undefined>((last, workout) => (!last || workout.date > last.date ? workout : last), undefined)
}

/**
 * Ce que cette séance peut apporter à son modèle, ou `null`. Une vieille séance
 * ne propose rien : seule la plus récente dit où l'on en est.
 */
export function findTemplateProgress(
  workout: Workout,
  workouts: Workout[],
  templates: WorkoutTemplate[],
): TemplateProgress | null {
  const done = workout.details?.strengthExercises ?? []
  if (workout.category !== 'musculation' || done.length === 0) return null
  const template = templates.find((item) => exercisesOf(item).length > 0 && isFromTemplate(workout, item))
  if (!template) return null
  if (workouts.some((item) => item.date > workout.date && isFromTemplate(item, template))) return null
  const { progress, added } = findExerciseProgress(exercisesOf(template), done)
  return progress.length > 0 || added.length > 0 ? { template, progress, added } : null
}

/** « 40 → 45 kg », « 10 → 12 reps », « 3 → 4 séries ». */
export function describeChange(name: string, { field, from, to }: ProgressChange): string {
  if (field === 'weight') {
    const next = displayLoad({ name, weight: to })
    const previous = from.trim()
    return previous ? `${displayLoad({ name, weight: previous }).replace(/\s*kg.*$/, '')} → ${next}` : next
  }
  const unit = field === 'sets' ? 'séries' : /[a-z]/i.test(to) ? '' : 'reps'
  return `${from.trim() ? `${from.trim()} → ` : ''}${to} ${unit}`.trim()
}

/** Séances dont la proposition a déjà reçu une réponse, sur cet appareil. */
const ANSWERED_KEY = 'sport-template-progress-answered'

export function readAnswered(): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(ANSWERED_KEY) ?? '[]')
    return Array.isArray(value) ? value.filter((item) => typeof item === 'string') : []
  } catch {
    return []
  }
}

export function markAnswered(workoutId: string) {
  try {
    localStorage.setItem(ANSWERED_KEY, JSON.stringify([...new Set([...readAnswered(), workoutId])].slice(-100)))
  } catch {
    /* stockage indisponible : la question reviendra */
  }
}
