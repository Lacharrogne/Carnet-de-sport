import { describe, expect, it } from 'vitest'

import { findWorkoutErrors, firstWorkoutError } from './workoutChecks'

const filled = { title: 'Jambes', date: '2026-12-20', duration: '45', today: '2026-12-28', isTemplate: false }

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
    expect(findWorkoutErrors({ ...filled, date: '', duration: '', isTemplate: true })).toEqual({})
    expect(Object.keys(findWorkoutErrors({ ...filled, title: '', duration: '0', isTemplate: true }))).toEqual(['title', 'duration'])
  })
})
