import { describe, expect, it } from 'vitest'

import type { Workout } from '../types/workout'
import type { WorkoutTemplate } from '../types/workoutTemplate'
import { buildStartChoices, lastTimeLabel } from './startChoices'

const today = '2026-12-27'
const exercises = (weight: string) => [{ id: 'e', name: 'Squat', sets: '3', reps: '10', weight, rest: '', notes: '' }]
const workout = (id: string, title: string, date: string, category = 'musculation') =>
  ({ id, title, date, category, details: category === 'musculation' ? { strengthExercises: exercises('50') } : {} }) as unknown as Workout
const template = (id: string, name: string, category = 'musculation') =>
  ({ id, name, category, payload: { title: name, details: category === 'musculation' ? { strengthExercises: exercises('40') } : {} } }) as unknown as WorkoutTemplate

describe('buildStartChoices', () => {
  it('propose le modèle, jamais la dernière séance du même nom', () => {
    const [choice, ...others] = buildStartChoices([workout('1', 'Legs', '2026-12-20')], [template('a', 'legs')], today)
    expect(others).toEqual([])
    expect(choice).toMatchObject({ key: 't-a', lastDate: '2026-12-20', exercises: [{ weight: '40' }] })
  })

  it('met en tête la séance faite il y a le plus longtemps', () => {
    const choices = buildStartChoices(
      [workout('1', 'Push', '2026-12-26'), workout('2', 'Legs', '2026-12-20'), workout('3', 'Pull', '2026-12-23'),
        workout('4', 'Essai', '2026-12-10'), workout('5', 'Vieille', '2026-01-10')],
      [template('a', 'Push'), template('b', 'Pull'), template('c', 'Legs'), template('d', 'Neuf')],
      today,
    )
    expect(choices.map((choice) => choice.title)).toEqual(['Legs', 'Pull', 'Push', 'Essai', 'Neuf', 'Vieille'])
  })

  it('garde les modèles des autres sports, pas ceux de musculation vides', () => {
    const empty = { ...template('x', 'Vide'), payload: { title: 'Vide' } } as unknown as WorkoutTemplate
    expect(buildStartChoices([workout('1', 'Footing', '2026-12-20', 'course')], [template('r', 'Footing', 'course'), empty], today))
      .toMatchObject([{ key: 't-r', category: 'course', lastDate: '2026-12-20' }])
  })
})

it('dit quand c’était', () => {
  expect([undefined, today, '2026-12-26', '2026-12-22', '2026-11-02'].map((date) => lastTimeLabel(date, today))).toEqual([
    'Jamais faite', 'Aujourd’hui', 'Hier', 'Il y a 5 jours', '2 nov.',
  ])
})
