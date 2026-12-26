import { describe, expect, it } from 'vitest'
import type { Workout } from '../types/workout'
import type { WorkoutTemplate } from '../types/workoutTemplate'
import {
  buildRestartChoices,
  buildWorkoutValues,
  cascadeSetChange,
  createExercise,
  findLastPerformance,
  liveExerciseFromHistory,
  parseRestSeconds,
  replaceExercise,
  sessionFromStrengthExercises,
  summarizeExercise,
} from './liveSession'

describe('parseRestSeconds', () => {
  it('comprend les écritures courantes', () => {
    expect(parseRestSeconds('90')).toBe(90)
    expect(parseRestSeconds('90 s')).toBe(90)
    expect(parseRestSeconds('2 min')).toBe(120)
    expect(parseRestSeconds('1 min 30')).toBe(90)
    expect(parseRestSeconds("1'30")).toBe(90)
  })

  it('retombe sur 90 s et borne les valeurs absurdes', () => {
    expect(parseRestSeconds('')).toBe(90)
    expect(parseRestSeconds('court')).toBe(90)
    expect(parseRestSeconds('3')).toBe(15)
    expect(parseRestSeconds('45 min')).toBe(600)
  })
})

describe('sessionFromStrengthExercises', () => {
  it('reprend séries, reps, charge et repos', () => {
    const session = sessionFromStrengthExercises('Haut du corps', [
      { id: 'a', name: 'Développé couché', sets: '4', reps: '8', weight: '72.5', rest: '2 min', notes: '' },
      { id: 'b', name: '  ', sets: '3', reps: '', weight: '', rest: '', notes: '' },
    ])
    expect(session.exercises).toHaveLength(1)
    const [exercise] = session.exercises
    expect(exercise.sets).toHaveLength(4)
    expect(exercise.sets[0]).toEqual({ reps: '8', weight: '72,5', done: false })
    expect(exercise.restSeconds).toBe(120)
  })
})

describe('summarizeExercise', () => {
  it('garde la charge max, les reps moyennes et le détail', () => {
    const exercise = createExercise('Squat', 3)
    exercise.sets = [
      { reps: '8', weight: '85', done: true },
      { reps: '8', weight: '90', done: true },
      { reps: '6', weight: '90', done: true },
    ]
    expect(summarizeExercise(exercise)).toMatchObject({
      name: 'Squat',
      sets: '3',
      reps: '7',
      weight: '90',
      notes: 'Détail : 8 × 85 kg · 8 × 90 kg · 6 × 90 kg',
    })
  })

  it('ignore les séries non cochées et les exercices vides', () => {
    const exercise = createExercise('Tractions', 3, '10', '')
    exercise.sets[0].done = true
    expect(summarizeExercise(exercise)).toMatchObject({ sets: '1', reps: '10', weight: '', notes: '' })
    expect(summarizeExercise(createExercise('Rien', 3))).toBeNull()
  })
})

describe('buildWorkoutValues', () => {
  it('produit une séance de musculation datée du jour avec la durée écoulée', () => {
    const exercise = createExercise('Squat', 1, '5', '100')
    exercise.sets[0].done = true
    const values = buildWorkoutValues(
      { title: '', startedAt: 0, exercises: [exercise] },
      47 * 60_000,
      '2026-12-15',
    )
    expect(values).toMatchObject({ title: 'Séance de musculation', category: 'musculation', date: '2026-12-15', duration: 47 })
    expect(values.details?.strengthExercises).toHaveLength(1)
  })

  it('garde les séries cochées d’un exercice resté sans nom', () => {
    const named = createExercise('Squat', 1, '5', '100')
    const nameless = createExercise('', 2, '8', '20')
    named.sets[0].done = true
    nameless.sets[0].done = true
    const { details } = buildWorkoutValues({ title: '', startedAt: 0, exercises: [named, nameless] }, 60_000, '2026-12-15')
    expect(details?.strengthExercises?.map(({ name, sets }) => [name, sets])).toEqual([['Squat', '1'], ['Exercice 2', '1']])
  })
})

describe('findLastPerformance', () => {
  it('trouve la séance la plus récente, sans tenir compte des accents ni de la casse', () => {
    const workouts = [
      { date: '2026-12-01', details: { strengthExercises: [{ name: 'Développé couché', weight: '65' }] } },
      { date: '2026-12-10', details: { strengthExercises: [{ name: 'developpe couche', weight: '70' }] } },
      { date: '2026-12-12', details: {} },
      { date: '2026-12-14', details: { strengthExercises: [{ name: 'Développé couché', sets: '', reps: '', weight: '' }] } },
    ] as unknown as Workout[]
    expect(findLastPerformance(workouts, 'Développé Couché')?.exercise.weight).toBe('70')
    expect(findLastPerformance(workouts, 'Squat')).toBeNull()
  })
})

describe('buildRestartChoices', () => {
  const exo = (name: string) => ({ id: name, name, sets: '3', reps: '8', weight: '50', rest: '', notes: '' })
  const workout = (id: string, title: string, date: string) =>
    ({
      id,
      title,
      category: 'musculation',
      date,
      duration: 60,
      intensity: 'Moyenne',
      feeling: 'Bon',
      notes: '',
      improvementIdea: '',
      trend: 'first',
      details: { strengthExercises: [exo('Squat')] },
    }) as unknown as Workout
  const template = (id: string, name: string) =>
    ({
      id,
      name,
      category: 'musculation',
      payload: { title: name, details: { strengthExercises: [exo('Squat')] } },
    }) as unknown as WorkoutTemplate

  it('fusionne séances et modèles du même nom, la dernière séance en priorité', () => {
    const choices = buildRestartChoices(
      [workout('1', 'Legs', '2026-12-10'), workout('2', 'Legs', '2026-12-18'), workout('3', 'Push', '2026-12-15')],
      [template('a', 'legs'), template('b', 'Pull')],
    )
    expect(choices.map((choice) => [choice.title, choice.lastDate])).toEqual([
      ['Legs', '2026-12-18'],
      ['Push', '2026-12-15'],
      ['Pull', undefined],
    ])
  })
})

describe('cascadeSetChange', () => {
  const sets = [
    { reps: '8', weight: '60', done: true },
    { reps: '8', weight: '60', done: false },
    { reps: '8', weight: '60', done: false },
    { reps: '6', weight: '70', done: false },
  ]

  it('reporte la nouvelle charge sur les séries suivantes identiques et pas faites', () => {
    const next = cascadeSetChange(sets, 1, { weight: '62,5' })
    expect(next.map((set) => set.weight)).toEqual(['60', '62,5', '62,5', '70'])
  })

  it('ne touche ni aux séries faites ni aux précédentes', () => {
    const next = cascadeSetChange(sets, 2, { reps: '10' })
    expect(next.map((set) => set.reps)).toEqual(['8', '8', '10', '6'])
  })
})

describe('exercices choisis en pleine séance', () => {
  const past = {
    id: 'w', date: '2026-12-20', title: 'Pecs',
    details: { strengthExercises: [{ id: 'e', name: 'Développé incliné', sets: '4', reps: '10', weight: '42,5', rest: '2 min', notes: '' }] },
  } as unknown as Workout

  it('reprend la dernière fois, sans se soucier des accents', () => {
    const added = liveExerciseFromHistory('developpe incline', [past])
    expect(added).toMatchObject({ restSeconds: 120, sets: Array(4).fill({ reps: '10', weight: '42,5', done: false }) })
    expect(liveExerciseFromHistory('Dips', [past])).toMatchObject({ name: 'Dips', restSeconds: 90, sets: Array(3).fill({ reps: '', weight: '', done: false }) })
  })

  it('remplace à la même place, pour les séries qui restent', () => {
    const bench = createExercise('Développé couché', 3, '8', '60', 75)
    const dips = createExercise('Dips', 2)
    const swapped = replaceExercise([bench, dips], bench.id, 'Développé incliné', [past])
    expect(swapped.map(({ name, sets, restSeconds }) => [name, sets.length, restSeconds])).toEqual([['Développé incliné', 3, 120], ['Dips', 2, 90]])

    const started = { ...bench, sets: bench.sets.map((set, index) => ({ ...set, done: index === 0 })) }
    const split = replaceExercise([started, dips], bench.id, 'Pompes', [past])
    expect(split.map(({ name, sets, restSeconds }) => [name, sets.length, restSeconds])).toEqual([['Développé couché', 1, 75], ['Pompes', 2, 75], ['Dips', 2, 90]])
    expect(split[0].sets[0]).toEqual({ reps: '8', weight: '60', done: true })
  })
})
