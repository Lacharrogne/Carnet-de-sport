import { describe, expect, it } from 'vitest'

import type { StrengthExercise, Workout } from '../types/workout'
import type { WorkoutTemplate } from '../types/workoutTemplate'
import { applyToTemplate, describeChange, findExerciseProgress, findTemplateProgress } from './templateProgress'

const exo = (name: string, sets: string, reps: string, weight: string, notes = ''): StrengthExercise => ({
  id: `${name}-id`, name, sets, reps, weight, rest: '90 s', notes,
})
const progressOf = (base: StrengthExercise, done: StrengthExercise) =>
  findExerciseProgress([base], [done]).progress.map(({ changes, isSure }) => [
    changes.map(({ field, to }) => `${field}=${to}`).join(' '),
    isSure,
  ])
const template = (exercises: StrengthExercise[], name = 'Pecs') =>
  ({ id: 't', name, category: 'musculation', payload: { title: name, details: { strengthExercises: exercises } } }) as unknown as WorkoutTemplate
const workout = (id: string, date: string, exercises: StrengthExercise[], title = 'Pecs') =>
  ({ id, date, title, category: 'musculation', details: { strengthExercises: exercises } }) as unknown as Workout

describe('findExerciseProgress', () => {
  it('garde la charge, les reps et les séries en hausse', () => {
    expect(progressOf(exo('Squat', '3', '10', '40'), exo('Squat', '3', '10', '45'))).toEqual([['weight=45', true]])
    expect(progressOf(exo('Squat', '3', '10', '40 kg'), exo('squat', '4', '12', '42,5'))).toEqual([['weight=42,5 kg reps=12 sets=4', true]])
    expect(progressOf(exo('Pompes', '3', '10', ''), exo('Pompes', '3', '12', ''))).toEqual([['reps=12', true]])
  })

  it('ignore toute baisse', () => {
    const base = exo('Squat', '3', '10', '40')
    expect(progressOf(base, exo('Squat', '3', '8', '40'))).toEqual([])
    expect(progressOf(base, exo('Squat', '2', '10', '40'))).toEqual([])
    expect(progressOf(base, exo('Squat', '4', '15', '30'))).toEqual([])
    expect(progressOf(base, exo('Squat', '3', '10', ''))).toEqual([])
    expect(progressOf(base, exo('Squat', '1', '15', '40'))).toEqual([])
    expect(progressOf(base, exo('Squat', '4', '7', '40'))).toEqual([])
  })

  it('monte la charge sans baisser les reps du modèle', () => {
    expect(progressOf(exo('Squat', '3', '10', '40'), exo('Squat', '3', '8', '45'))).toEqual([['weight=45', true]])
    // 45 kg une seule fois ne vaut pas 40 kg dix fois.
    expect(progressOf(exo('Squat', '3', '10', '40'), exo('Squat', '3', '2', '45'))).toEqual([])
  })

  it('signale une charge tenue sur une seule série', () => {
    const done = exo('Squat', '3', '9', '50', 'Détail : 10 × 40 kg · 10 × 40 kg · 8 × 50 kg')
    expect(progressOf(exo('Squat', '3', '10', '40'), done)).toEqual([['weight=50', false]])
  })

  it('compte à l’envers sur une machine à assistance', () => {
    const base = exo('Tractions assistées', '3', '8', '25')
    expect(progressOf(base, exo('Tractions assistées', '3', '8', '20'))).toEqual([['weight=20', true]])
    expect(progressOf(base, exo('Tractions assistées', '3', '8', '30'))).toEqual([])
    expect(progressOf(base, exo('Tractions assistées', '3', '8', '0'))).toEqual([['weight=0', true]])
  })

  it('lit une fourchette par le haut et garde le texte autour', () => {
    expect(progressOf(exo('Squat', '3', '8-10', '40'), exo('Squat', '3', '10', '40'))).toEqual([])
    expect(progressOf(exo('Squat', '3', '8-10', '40'), exo('Squat', '3', '12', '40'))).toEqual([['reps=12', true]])
    expect(progressOf(exo('Fentes', '3', '10 par jambe', '10'), exo('Fentes', '3', '12', '10'))).toEqual([['reps=12 par jambe', true]])
  })
})

describe('findTemplateProgress', () => {
  const base = template([exo('Développé couché', '3', '10', '60'), exo('Dips', '3', '10', ''), exo('Écarté', '3', '12', '14')])
  const tired = workout('w', '2026-12-27', [
    exo('Développé couché', '3', '10', '65'), exo('Écarté', '3', '9', '14'), exo('Pompes', '3', '12', ''),
  ])

  it('après une séance fatiguée, seul le progrès entre dans le modèle', () => {
    const found = findTemplateProgress(tired, [tired], [base])!
    expect(found.progress.map((item) => item.name)).toEqual(['Développé couché'])
    expect(found.added.map((item) => item.name)).toEqual(['Pompes'])
    const next = applyToTemplate(found.template, found.progress).payload.details!.strengthExercises!
    expect(next.map(({ name, reps, weight }) => [name, reps, weight])).toEqual([
      ['Développé couché', '10', '65'], ['Dips', '10', ''], ['Écarté', '12', '14'],
    ])
    expect(findTemplateProgress(tired, [tired], [applyToTemplate(base, found.progress, found.added)])).toBeNull()
  })

  it('ne propose rien pour une ancienne séance ou un autre nom', () => {
    expect(findTemplateProgress(tired, [tired, workout('x', '2026-12-28', [])], [base])).toBeNull()
    expect(findTemplateProgress({ ...tired, title: 'Dos' }, [tired], [base])).toBeNull()
  })
})

it('écrit les changements simplement', () => {
  expect(describeChange('Squat', { field: 'weight', from: '40', to: '45' })).toBe('40 → 45 kg')
  expect(describeChange('Squat', { field: 'weight', from: '', to: '45' })).toBe('45 kg')
  expect(describeChange('Dips assistés', { field: 'weight', from: '25', to: '20' })).toBe("25 → 20 kg d'aide")
  expect(describeChange('Squat', { field: 'reps', from: '10', to: '12' })).toBe('10 → 12 reps')
  expect(describeChange('Squat', { field: 'sets', from: '3', to: '4' })).toBe('3 → 4 séries')
})
