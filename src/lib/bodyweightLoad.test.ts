import { describe, expect, it } from 'vitest'
import type { Workout } from '../types/workout'
import { EXERCISE_NAMES } from '../data/exerciseLibrary'
import { BODYWEIGHT_SHARE, bodyWeightOn, bodyweightShare, effectiveLoad, withBodyweightLoads } from './bodyweightLoad'

const entries = [
  { id: 'a', date: '2026-10-01', weight: 72 },
  { id: 'b', date: '2026-12-01', weight: 70 },
]

describe('charge au poids du corps', () => {
  it('ne parle que d’exercices de la bibliothèque', () => {
    for (const name of Object.keys(BODYWEIGHT_SHARE)) expect(EXERCISE_NAMES).toContain(name)
  })

  it('reconnaît les exercices sans tenir compte des accents', () => {
    expect(bodyweightShare('tractions')).toBe(1)
    expect(bodyweightShare('Pompes inclinees')).toBe(0.5)
    expect(bodyweightShare('Squat')).toBeNull()
  })

  it('prend la pesée du jour ou d’avant, sinon la première, sinon le profil', () => {
    expect(bodyWeightOn('2026-12-15', entries, 80)).toBe(70)
    expect(bodyWeightOn('2026-11-15', entries, 80)).toBe(72)
    expect(bodyWeightOn('2026-01-01', entries, 80)).toBe(72)
    expect(bodyWeightOn('2026-01-01', [], 80)).toBe(80)
    expect(bodyWeightOn('2026-01-01', [], 0)).toBe(0)
  })

  it('ajoute le lest à la part du poids du corps', () => {
    expect(effectiveLoad('Tractions', 'Poids du corps', 70)).toBe(70)
    expect(effectiveLoad('Tractions', '', 70)).toBe(70)
    expect(effectiveLoad('Tractions', '10', 70)).toBe(80)
    expect(effectiveLoad('Pompes', '0', 70)).toBe(44.8)
    expect(effectiveLoad('Squat', '60', 70)).toBe(60)
    expect(effectiveLoad('Pompes', 'Poids du corps', 0)).toBe(0)
  })

  it('remplace la charge seulement dans la copie servant aux calculs', () => {
    const workout = {
      id: 'w',
      date: '2026-12-15',
      details: {
        strengthExercises: [
          { id: '1', name: 'Tractions', sets: '4', reps: '8', weight: 'Poids du corps', rest: '', notes: '' },
          { id: '2', name: 'Squat', sets: '4', reps: '8', weight: '80', rest: '', notes: '' },
        ],
      },
    } as unknown as Workout
    const enriched = withBodyweightLoads(workout, entries, 0)
    expect(enriched.details?.strengthExercises?.map((exercise) => exercise.weight)).toEqual(['70', '80'])
    expect(workout.details?.strengthExercises?.[0].weight).toBe('Poids du corps')
  })
})
