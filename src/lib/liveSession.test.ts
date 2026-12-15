import { describe, expect, it } from 'vitest'
import type { Workout } from '../types/workout'
import {
  buildWorkoutValues,
  createExercise,
  findLastPerformance,
  parseRestSeconds,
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
})

describe('findLastPerformance', () => {
  it('trouve la séance la plus récente, sans tenir compte des accents ni de la casse', () => {
    const workouts = [
      { date: '2026-12-01', details: { strengthExercises: [{ name: 'Développé couché', weight: '65' }] } },
      { date: '2026-12-10', details: { strengthExercises: [{ name: 'developpe couche', weight: '70' }] } },
      { date: '2026-12-12', details: {} },
    ] as unknown as Workout[]
    expect(findLastPerformance(workouts, 'Développé Couché')?.exercise.weight).toBe('70')
    expect(findLastPerformance(workouts, 'Squat')).toBeNull()
  })
})
