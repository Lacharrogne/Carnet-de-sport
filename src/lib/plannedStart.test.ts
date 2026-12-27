import { describe, expect, it } from 'vitest'
import type { PlannedWorkout } from '../types/plannedWorkout'
import type { Workout } from '../types/workout'
import type { WorkoutTemplate } from '../types/workoutTemplate'
import { plannedDoneBy, templateFromPlanned } from './plannedStart'

const legs: PlannedWorkout = { id: 'p1', title: 'Jambes', category: 'musculation', date: '2026-12-26', duration: 60 }
const exo = (name: string) => ({ strengthExercises: [{ id: name, name, sets: '3', reps: '8', weight: '', rest: '', notes: '' }] })
const past = (title: string, date: string, name: string) =>
  ({ id: date, title, category: 'musculation', date, duration: 50, details: exo(name) }) as Workout
const model = { id: 't', name: 'jambes ', category: 'musculation', payload: { details: exo('Presse') } } as WorkoutTemplate
const nameOf = (template: WorkoutTemplate) => template.payload.details?.strengthExercises?.[0]?.name

describe('commencer une séance prévue', () => {
  it('reprend ce qui est préparé, sinon le modèle, sinon la dernière séance de ce nom', () => {
    const workouts = [past('Jambes', '2026-12-01', 'Fentes'), past('Jambes', '2026-12-10', 'Squat'), past('Dos', '2026-12-20', 'Rowing')]
    expect(nameOf(templateFromPlanned({ ...legs, details: exo('Hack squat') }, [model], workouts))).toBe('Hack squat')
    expect(nameOf(templateFromPlanned({ ...legs, details: exo(' ') }, [model], workouts))).toBe('Presse')
    expect(nameOf(templateFromPlanned(legs, [], workouts))).toBe('Squat')
    expect(templateFromPlanned(legs, [], []).payload.details).toBeUndefined()
  })

  it('suit les progrès entrés dans le modèle depuis, jamais une baisse', () => {
    const at = (reps: string, weight: string) => ({ strengthExercises: [{ id: 's', name: 'Squat', sets: '3', reps, weight, rest: '', notes: '' }] })
    const start = (planned: [string, string], now: [string, string]) =>
      templateFromPlanned({ ...legs, details: at(...planned) }, [{ ...model, payload: { ...model.payload, details: at(...now) } }], []).payload.details?.strengthExercises?.[0]
    expect(start(['10', '40'], ['10', '45'])).toMatchObject({ reps: '10', weight: '45' })
    expect(start(['10', '50'], ['8', '45'])).toMatchObject({ reps: '10', weight: '50' })
  })

  it('retire du planning la séance commencée, même faite un autre jour ou renommée', () => {
    const done = { title: 'Jambes et mollets', category: 'musculation' as const, date: '2026-12-28' }
    expect(plannedDoneBy([legs], done, 'p1')?.id).toBe('p1')
    expect(plannedDoneBy([legs], done)).toBeUndefined()
  })

  it('reconnaît la séance du jour lancée autrement, une seule à la fois', () => {
    const twin = { ...legs, id: 'p2' }
    expect(plannedDoneBy([legs, twin], { ...legs, title: 'JAMBES' })?.id).toBe('p1')
    expect(plannedDoneBy([legs], { ...legs, category: 'yoga' })).toBeUndefined()
    expect(plannedDoneBy([legs], { ...legs, date: '2026-12-25' })).toBeUndefined()
    // La séance commencée a déjà quitté le planning : sa voisine ne bouge pas.
    expect(plannedDoneBy([twin], legs, 'p1')).toBeUndefined()
  })
})
