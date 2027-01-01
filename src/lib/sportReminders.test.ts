import { describe, expect, it } from 'vitest'

import type { PlannedWorkout } from '../types/plannedWorkout'
import type { Workout } from '../types/workout'
import { buildSportReminders } from './sportReminders'

const planned = (date: string, title = 'Haut du corps'): PlannedWorkout => ({
  id: `${title}-${date}`,
  title,
  category: 'musculation',
  date,
  duration: 45,
})

const done = (date: string, duration = 30): Workout =>
  ({ id: date, title: 'Séance', category: 'course', date, duration }) as Workout

// Jeudi 17 décembre 2026.
const thursday = new Date(2026, 11, 17, 9)

describe('buildSportReminders', () => {
  it("rappelle la séance du jour et celle de demain", () => {
    const texts = buildSportReminders(
      [planned('2026-12-17'), planned('2026-12-18', 'Footing')],
      [],
      0,
      thursday,
    ).map((reminder) => reminder.text)
    expect(texts).toEqual([
      'C’est le jour\u00a0: Haut du corps (45 min)',
      'Demain\u00a0: Footing (45 min)',
    ])
  })

  it('ne rappelle pas la séance du jour une fois une séance faite', () => {
    expect(buildSportReminders([planned('2026-12-17')], [done('2026-12-17')], 0, thursday)).toEqual(
      [],
    )
  })

  it("pousse le week-end si l'objectif n'est pas atteint", () => {
    const saturday = new Date(2026, 11, 19, 10)
    const reminders = buildSportReminders([], [done('2026-12-15', 100)], 150, saturday)
    expect(reminders.map((reminder) => reminder.text)).toEqual([
      'Encore 50 min pour boucler votre objectif de la semaine',
    ])
  })

  it('ne pousse pas en semaine ni objectif atteint', () => {
    expect(buildSportReminders([], [], 150, thursday)).toEqual([])
    const sunday = new Date(2026, 11, 20, 10)
    expect(buildSportReminders([], [done('2026-12-15', 200)], 150, sunday)).toEqual([])
  })
})
