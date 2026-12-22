import { describe, expect, it } from 'vitest'
import type { WorkoutTemplate } from '../types/workoutTemplate'
import { plannedFormFromTemplate } from './templateToPlanned'

const template = (overrides: Partial<WorkoutTemplate['payload']> = {}): WorkoutTemplate => ({
  id: 't1',
  name: 'PUSH',
  category: 'musculation',
  payload: {
    title: 'PUSH',
    category: 'musculation',
    date: '',
    duration: 60,
    intensity: 'Moyenne',
    feeling: 'Bon',
    notes: 'Échauffement épaules',
    improvementIdea: '',
    trend: 'first',
    details: {
      strengthExercises: [
        { id: 'a', name: 'Développé couché', sets: '4', reps: '8', weight: '70', rest: '2 min', notes: '' },
      ],
    },
    ...overrides,
  },
})

describe('plannedFormFromTemplate', () => {
  it('reprend nom, sport, durée, consignes et exercices avec de nouveaux identifiants', () => {
    let n = 0
    const result = plannedFormFromTemplate(template(), () => `new-${++n}`)

    expect(result.title).toBe('PUSH')
    expect(result.category).toBe('musculation')
    expect(result.duration).toBe('60')
    expect(result.objective).toBe('Échauffement épaules')
    expect(result.strengthExercises).toEqual([
      { id: 'new-1', name: 'Développé couché', sets: '4', reps: '8', weight: '70', rest: '2 min', notes: '' },
    ])
  })

  it('laisse la durée vide quand le modèle n’en a pas', () => {
    expect(plannedFormFromTemplate(template({ duration: 0 }), () => 'x').duration).toBe('')
  })

  it('reprend distance et allure d’un modèle de course', () => {
    const run = template({
      category: 'course',
      duration: 42.5,
      details: { distance: 8.5, pace: '4:30' },
    })
    const result = plannedFormFromTemplate({ ...run, category: 'course' }, () => 'x')

    expect(result.duration).toBe('42:30')
    expect(result.distance).toBe('8,5')
    expect(result.pace).toBe('4:30')
    expect(result.strengthExercises).toEqual([])
  })

  it('laisse recalculer une allure qui ne fait que redire distance et durée', () => {
    const run = template({
      category: 'course',
      duration: 42.5,
      details: { distance: 8.5, pace: '5:00' },
    })
    expect(plannedFormFromTemplate(run, () => 'x').pace).toBe('')
  })
})
