import { describe, expect, it } from 'vitest'
import type { Workout } from '../types/workout'
import { getRecoveryWorkout, isDemandingWorkout } from './recovery'

const workout = (overrides: Partial<Workout>): Workout =>
  ({
    id: 'w',
    title: 'Séance',
    category: 'course',
    date: '2026-12-15',
    duration: 30,
    intensity: 'Moyenne',
    feeling: 'Bon',
    notes: '',
    improvementIdea: '',
    trend: 'stable',
    ...overrides,
  }) as Workout

const NOW = new Date(2026, 11, 15, 19, 30)

describe('isDemandingWorkout', () => {
  it('reconnaît les séances longues, intenses ou de musculation', () => {
    expect(isDemandingWorkout(workout({ duration: 75 }))).toBe(true)
    expect(isDemandingWorkout(workout({ duration: 35, intensity: 'Difficile' }))).toBe(true)
    expect(isDemandingWorkout(workout({ duration: 50, category: 'musculation' }))).toBe(true)
  })

  it('ignore une petite séance tranquille', () => {
    expect(isDemandingWorkout(workout({ duration: 25, intensity: 'Facile' }))).toBe(false)
    expect(isDemandingWorkout(workout({ duration: 40, category: 'musculation' }))).toBe(false)
  })
})

describe('getRecoveryWorkout', () => {
  it('prend la grosse séance du jour en priorité', () => {
    const result = getRecoveryWorkout(
      [
        workout({ id: 'hier', date: '2026-12-14', duration: 90 }),
        workout({ id: 'jour', date: '2026-12-15', duration: 60 }),
      ],
      NOW,
    )
    expect(result?.workout.id).toBe('jour')
    expect(result?.when).toBe('today')
  })

  it('se souvient de la séance d’hier', () => {
    const result = getRecoveryWorkout(
      [workout({ date: '2026-12-14', duration: 70 })],
      NOW,
    )
    expect(result?.when).toBe('yesterday')
  })

  it('ne propose rien pour une séance plus ancienne, future ou légère', () => {
    expect(
      getRecoveryWorkout(
        [
          workout({ date: '2026-12-13', duration: 120 }),
          workout({ date: '2026-12-16', duration: 120 }),
          workout({ date: '2026-12-15', duration: 20, intensity: 'Facile' }),
        ],
        NOW,
      ),
    ).toBeNull()
  })
})
