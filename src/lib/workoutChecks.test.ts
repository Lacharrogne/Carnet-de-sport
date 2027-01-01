import { describe, expect, it } from 'vitest'

import { describeEmptyExercises, findWorkoutErrors, firstWorkoutError } from './workoutChecks'

const filled = { title: 'Jambes', date: '2026-12-20', duration: '45', today: '2026-12-28', kind: 'workout' as const }

describe('findWorkoutErrors', () => {
  it('laisse partir une séance complète', () => {
    expect(findWorkoutErrors(filled)).toEqual({})
    expect(findWorkoutErrors({ ...filled, duration: '27:58' })).toEqual({})
  })

  it('signale le nom et la durée en même temps', () => {
    const errors = findWorkoutErrors({ ...filled, title: '  ', duration: '' })
    expect(Object.keys(errors)).toEqual(['title', 'duration'])
    expect(firstWorkoutError(errors)).toBe('title')
  })

  it('refuse une durée nulle, une date vide ou à venir', () => {
    expect(findWorkoutErrors({ ...filled, duration: '0' }).duration).toBeTruthy()
    expect(findWorkoutErrors({ ...filled, date: '' }).date).toContain('Choisis')
    expect(findWorkoutErrors({ ...filled, date: '2026-12-29' }).date).toContain('planning')
  })

  it('ne demande que le nom pour un modèle', () => {
    expect(findWorkoutErrors({ ...filled, date: '', duration: '', kind: 'template' })).toEqual({})
    expect(Object.keys(findWorkoutErrors({ ...filled, title: '', duration: '0', kind: 'template' }))).toEqual(['title', 'duration'])
  })

  it('accepte une date à venir au planning, mais pas une date vide', () => {
    expect(findWorkoutErrors({ ...filled, date: '2027-01-04', kind: 'planned' })).toEqual({})
    expect(Object.keys(findWorkoutErrors({ ...filled, title: '', date: '', duration: '', kind: 'planned' }))).toEqual(['title', 'date', 'duration'])
  })
})

describe('describeEmptyExercises', () => {
  const exercise = (name: string, more = {}) => ({ id: name, name, sets: '', reps: '', weight: '', rest: '', notes: '', ...more })

  it('nomme seulement les exercices où rien n’est noté', () => {
    expect(describeEmptyExercises([exercise('Squat'), exercise('Dips', { reps: '8' })])).toMatch(/: Squat\. .*cet exercice ne comptera pas/)
    expect(describeEmptyExercises([exercise('Squat'), exercise('Dips', { rest: '2 min' })])).toMatch(/: Squat, Dips\. .*ces exercices ne compteront pas/)
  })

  it('ne dit rien quand tout est noté, ou sans exercice', () => {
    expect(describeEmptyExercises([exercise('Squat', { sets: '3' }), exercise(' ')])).toBeNull()
    expect(describeEmptyExercises(undefined)).toBeNull()
  })
})
