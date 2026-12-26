/**
 * Logique du sélecteur d'exercices en cartes : recherche, exercices
 * habituels et pré-remplissage depuis la dernière séance. Pur et testé.
 */
import { isMachineExercise, type ExerciseGroup } from '../data/exerciseLibrary'
import type { StrengthExercise, Workout } from '../types/workout'

export type ExerciseChoice = {
  name: string
  zone: string
}

/** Minuscules, sans accents ni espaces superflus : « Écarté » = « ecarte ». */
export function normalizeExerciseName(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim()
}

/** Tous les exercices de la bibliothèque, à plat, avec leur groupe. */
export function flattenGroups(groups: ExerciseGroup[]): ExerciseChoice[] {
  return groups.flatMap((group) =>
    group.exercises.map((name) => ({ name, zone: group.zone })),
  )
}

/**
 * Recherche dans tous les groupes à la fois. Chaque mot tapé doit se
 * retrouver dans le nom ou le groupe (« dev inc » trouve « Développé incliné »,
 * « pecto » trouve tous les exercices des pectoraux, « machine dos » les
 * machines du dos même si leur nom ne le dit pas).
 */
export function searchExercises(
  query: string,
  groups: ExerciseGroup[],
): ExerciseChoice[] {
  const words = normalizeExerciseName(query).split(' ').filter(Boolean)
  if (words.length === 0) return []

  return flattenGroups(groups).filter((choice) => {
    const haystack = normalizeExerciseName(`${choice.name} ${choice.zone} ${isMachineExercise(choice.name) ? 'machine' : ''}`)
    return words.every((word) => haystack.includes(word))
  })
}

/** Vrai si la recherche correspond exactement à un exercice de la liste. */
export function hasExactMatch(query: string, choices: ExerciseChoice[]): boolean {
  const target = normalizeExerciseName(query)
  return choices.some((choice) => normalizeExerciseName(choice.name) === target)
}

function byMostRecent(workouts: Workout[]): Workout[] {
  return [...workouts].sort((a, b) => b.date.localeCompare(a.date))
}

/**
 * Les exercices que tu fais le plus souvent (une fois par séance au plus),
 * du plus fréquent au moins fréquent ; à égalité, le plus récent d'abord.
 * Un nom de la bibliothèque garde son orthographe officielle ; un exercice
 * perso garde l'orthographe de sa dernière saisie.
 */
export function getUsualExercises(
  workouts: Workout[],
  groups: ExerciseGroup[],
  limit = 8,
): ExerciseChoice[] {
  const library = new Map(
    flattenGroups(groups).map((choice) => [normalizeExerciseName(choice.name), choice]),
  )
  const stats = new Map<string, { choice: ExerciseChoice; count: number; rank: number }>()

  byMostRecent(workouts).forEach((workout, rank) => {
    const seenInWorkout = new Set<string>()

    for (const exercise of workout.details?.strengthExercises ?? []) {
      const key = normalizeExerciseName(exercise.name)
      if (key.length < 2 || seenInWorkout.has(key)) continue
      seenInWorkout.add(key)

      const current = stats.get(key)
      if (current) {
        current.count += 1
      } else {
        stats.set(key, {
          choice: library.get(key) ?? { name: exercise.name.trim(), zone: 'Perso' },
          count: 1,
          rank,
        })
      }
    }
  })

  return [...stats.values()]
    .sort((a, b) => b.count - a.count || a.rank - b.rank)
    .slice(0, limit)
    .map((entry) => entry.choice)
}

/**
 * Nouvel exercice prêt à remplir : séries, reps, charge et repos reprennent
 * la dernière fois où tu l'as fait. La note, elle, repart à zéro.
 */
export function createExerciseFromHistory(
  name: string,
  workouts: Workout[],
  id: string,
): StrengthExercise {
  const target = normalizeExerciseName(name)
  const exercise: StrengthExercise = {
    id,
    name: name.trim(),
    sets: '',
    reps: '',
    weight: '',
    rest: '',
    notes: '',
  }

  for (const workout of byMostRecent(workouts)) {
    const match = workout.details?.strengthExercises?.find(
      (item) => normalizeExerciseName(item.name) === target,
    )
    if (!match) continue
    if (!match.sets.trim() && !match.reps.trim() && !match.weight.trim()) continue

    return {
      ...exercise,
      sets: match.sets,
      reps: match.reps,
      weight: match.weight,
      rest: match.rest,
    }
  }

  return exercise
}

export function isExerciseSelected(
  exercises: { name: string }[],
  name: string,
): boolean {
  const target = normalizeExerciseName(name)
  return exercises.some((exercise) => normalizeExerciseName(exercise.name) === target)
}

/**
 * Un toucher sur une carte : ajoute l'exercice (pré-rempli) s'il n'est pas
 * dans la séance, sinon le retire.
 */
export function toggleExerciseInList(
  exercises: StrengthExercise[],
  name: string,
  workouts: Workout[],
  createId: () => string,
): StrengthExercise[] {
  const target = normalizeExerciseName(name)
  if (target.length === 0) return exercises

  const index = exercises.findIndex(
    (exercise) => normalizeExerciseName(exercise.name) === target,
  )

  if (index >= 0) {
    return exercises.filter((_, position) => position !== index)
  }

  return [...exercises, createExerciseFromHistory(name, workouts, createId())]
}
