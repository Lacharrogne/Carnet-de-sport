import { describe, expect, it } from 'vitest'
import type { Workout } from '../types/workout'
import { getWeekMinutes, pickWorkoutCelebration } from './achievements'

const workout = (date: string, duration = 30, id = date): Workout =>
  ({
    id,
    title: 'Séance',
    category: 'course',
    date,
    duration,
    intensity: 'Moyenne',
    feeling: 'Bon',
    notes: '',
    improvementIdea: '',
  }) as Workout

function dateKey(offsetDays: number) {
  const date = new Date()
  date.setDate(date.getDate() + offsetDays)
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

// Mercredi 16 décembre 2026 : la semaine va du lundi 14 au dimanche 20.
const wednesday = new Date('2026-12-16T12:00:00')

describe('getWeekMinutes', () => {
  it('additionne les séances du lundi au dimanche', () => {
    const workouts = [
      workout('2026-12-13', 60), // dimanche précédent : hors semaine
      workout('2026-12-14', 30),
      workout('2026-12-16', 45),
      workout('2026-12-20', 20),
      workout('2026-12-21', 90), // lundi suivant : hors semaine
    ]
    expect(getWeekMinutes(workouts, wednesday)).toBe(95)
  })

  it('traite le dimanche comme la fin de la semaine', () => {
    const sunday = new Date('2026-12-20T12:00:00')
    expect(getWeekMinutes([workout('2026-12-14', 30)], sunday)).toBe(30)
  })
})

describe('pickWorkoutCelebration', () => {
  it("fête l'objectif de la semaine quand il est franchi", () => {
    const before = [workout('2026-12-14', 100)]
    const after = [workout('2026-12-16', 60, 'new'), ...before]
    expect(pickWorkoutCelebration(before, after, 150, wednesday)?.title).toBe(
      'Objectif de la semaine atteint\u00a0!',
    )
  })

  it('ne refête pas un objectif déjà atteint', () => {
    const before = [workout('2026-12-14', 200)]
    const after = [workout('2026-12-16', 30, 'new'), ...before]
    expect(pickWorkoutCelebration(before, after, 150, wednesday)).toBeNull()
  })

  it('fête une série de 3 jours', () => {
    const before = [workout(dateKey(-2)), workout(dateKey(-1))]
    const after = [workout(dateKey(0)), ...before]
    expect(pickWorkoutCelebration(before, after, 0)?.title).toBe(
      "3 jours d'affilée\u00a0!",
    )
  })

  it('fête la 10e séance', () => {
    const before = Array.from({ length: 9 }, (_, index) =>
      workout('2020-01-01', 10, `old-${index}`),
    )
    const after = [workout('2020-01-02', 10, 'new'), ...before]
    expect(pickWorkoutCelebration(before, after, 0)?.title).toBe('10 séances\u00a0!')
  })

  it('renvoie null sans réussite', () => {
    const before = [workout('2020-01-01')]
    const after = [workout('2020-01-05', 30, 'new'), ...before]
    expect(pickWorkoutCelebration(before, after, 0)).toBeNull()
  })
})
