/**
 * Recherche, filtres et tri des séances. Pur et testé.
 * Les filtres vivent dans l'adresse : un rechargement ou un retour les garde.
 */
import { SPORT_CATEGORIES } from '../data/sportOptions'
import type { SportCategoryId, Workout, WorkoutIntensity } from '../types/workout'
import { normalizeExerciseName } from './exercisePicker'

export const SORT_OPTIONS = {
  recentes: 'Plus récentes',
  anciennes: 'Plus anciennes',
  longues: 'Plus longues',
  courtes: 'Plus courtes',
  intenses: 'Plus intenses',
  records: 'Records d’abord',
} as const

export type SortOption = keyof typeof SORT_OPTIONS

export type WorkoutFilters = {
  search: string
  category: 'all' | SportCategoryId
  sort: SortOption
}

export const NO_FILTERS: WorkoutFilters = { search: '', category: 'all', sort: 'recentes' }

export function readWorkoutFilters(params: URLSearchParams): WorkoutFilters {
  const category = params.get('sport') ?? ''
  const sort = params.get('tri') ?? ''
  return {
    search: params.get('q') ?? '',
    category: SPORT_CATEGORIES.find((item) => item.id === category)?.id ?? 'all',
    sort: Object.hasOwn(SORT_OPTIONS, sort) ? (sort as SortOption) : 'recentes',
  }
}

export function writeWorkoutFilters(filters: WorkoutFilters): URLSearchParams {
  const params = new URLSearchParams()
  if (filters.search.trim()) params.set('q', filters.search)
  if (filters.category !== 'all') params.set('sport', filters.category)
  if (filters.sort !== 'recentes') params.set('tri', filters.sort)
  return params
}

let lastSearch = ''
/** Derniers filtres de la page Séances, pour y revenir après une modification. */
export const rememberFilters = (params: URLSearchParams) => {
  lastSearch = params.toString()
}
export const workoutsPath = () => (lastSearch ? `/workouts?${lastSearch}` : '/workouts')

const TREND_WORDS: Record<Workout['trend'], string> = {
  progress: 'progression',
  stable: 'stable',
  regress: 'régression',
  record: 'record',
  first: 'première séance',
}

const wordsOf = (text: string) => normalizeExerciseName(text).split(/[^a-z0-9]+/).filter(Boolean)

/** Ce qu'une personne peut chercher : jamais les nombres de séries ou de reps, qui répondraient à tout. */
function searchableWords(workout: Workout): string[] {
  const details = workout.details
  return wordsOf(
    [
      workout.title,
      workout.notes,
      workout.improvementIdea,
      SPORT_CATEGORIES.find((item) => item.id === workout.category)?.label,
      workout.intensity,
      TREND_WORDS[workout.trend],
      new Date(`${workout.date}T12:00:00`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }),
      details?.exercises,
      details?.swimmingStyle,
      details?.position,
      details?.bodyZones,
      ...(details?.strengthExercises ?? []).flatMap((exercise) => [exercise.name, exercise.notes]),
    ]
      .filter(Boolean)
      .join(' '),
  )
}

/** Chaque mot tapé doit commencer un mot de la séance, dans n'importe quel ordre. */
export function matchesSearch(workout: Workout, search: string): boolean {
  const typed = wordsOf(search)
  if (typed.length === 0) return search.trim() === ''
  const words = searchableWords(workout)
  // Le pluriel ne change rien : « tractions » trouve « Traction lestée ».
  const stem = (word: string) => (word.length > 3 ? word.replace(/[sx]$/, '') : word)
  return typed.every((word) =>
    /^\d+$/.test(word) ? words.includes(word) : words.some((item) => item.startsWith(stem(word))),
  )
}

const INTENSITY: Record<WorkoutIntensity, number> = { Facile: 1, Moyenne: 2, Difficile: 3 }

/** À égalité, la plus récente d'abord ; le même jour, la dernière ajoutée d'abord. */
export function filterWorkouts(workouts: Workout[], filters: WorkoutFilters): Workout[] {
  const recent = (a: Workout, b: Workout) => b.date.localeCompare(a.date)
  const compare: Record<SortOption, (a: Workout, b: Workout) => number> = {
    recentes: recent,
    anciennes: (a, b) => -recent(a, b),
    longues: (a, b) => b.duration - a.duration || recent(a, b),
    courtes: (a, b) => a.duration - b.duration || recent(a, b),
    intenses: (a, b) => (INTENSITY[b.intensity] ?? 0) - (INTENSITY[a.intensity] ?? 0) || recent(a, b),
    records: (a, b) => Number(b.trend === 'record') - Number(a.trend === 'record') || recent(a, b),
  }
  return workouts
    .filter(
      (workout) =>
        (filters.category === 'all' || workout.category === filters.category) &&
        matchesSearch(workout, filters.search),
    )
    .sort(compare[filters.sort])
}
