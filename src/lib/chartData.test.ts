import { describe, expect, it } from 'vitest'
import type { Workout } from '../types/workout'
import {
  activityLevel,
  buildActivityCalendar,
  buildSportMix,
  buildWeekdayProfile,
  durationTicks,
  formatDurationTick,
  niceTicks,
  toDateKey,
} from './chartData'

// Jeudi 17 décembre 2026.
const today = new Date(2026, 11, 17, 15, 0)

const workout = (date: string, duration: number, category = 'course'): Workout =>
  ({ id: `${date}-${category}-${duration}`, title: 't', category, date, duration }) as Workout

const categories = [
  { id: 'course', label: 'Course à pied', emoji: '🏃' },
  { id: 'musculation', label: 'Musculation', emoji: '🏋️' },
  { id: 'velo', label: 'Vélo', emoji: '🚴' },
  { id: 'yoga', label: 'Yoga', emoji: '🧘' },
  { id: 'natation', label: 'Natation', emoji: '🏊' },
  { id: 'marche', label: 'Marche', emoji: '🚶' },
  { id: 'hiit', label: 'HIIT', emoji: '🔥' },
]

describe('buildActivityCalendar', () => {
  const calendar = buildActivityCalendar(
    [
      workout('2026-12-17', 45),
      workout('2026-12-16', 20),
      workout('2026-12-16', 50, 'musculation'),
      workout('2026-12-15', 95),
      workout('2026-12-10', 30),
      workout('2025-01-01', 60),
    ],
    today,
  )

  it('aligne 16 semaines du lundi au dimanche, la courante en dernier', () => {
    expect(calendar.weeks).toHaveLength(16)
    expect(calendar.weeks[15][0].key).toBe('2026-12-14')
    expect(calendar.weeks[15][3].isToday).toBe(true)
    expect(calendar.weeks[15][4].isFuture).toBe(true)
    expect(calendar.weeks[0][0].key).toBe('2026-08-31')
  })

  it('cumule les séances du même jour et ignore le futur et l’ancien', () => {
    const wednesday = calendar.weeks[15][2]
    expect(wednesday.minutes).toBe(70)
    expect(wednesday.count).toBe(2)
    expect(wednesday.level).toBe(3)
    expect(calendar.activeDays).toBe(4)
    expect(calendar.totalMinutes).toBe(240)
  })

  it('calcule les suites de jours actifs', () => {
    expect(calendar.longestStreak).toBe(3)
    expect(calendar.currentStreak).toBe(3)
    const restToday = buildActivityCalendar([workout('2026-12-16', 30), workout('2026-12-15', 30)], today)
    expect(restToday.currentStreak).toBe(2)
  })

  it('classe les minutes en cinq niveaux', () => {
    expect([0, 10, 30, 60, 90].map(activityLevel)).toEqual([0, 1, 2, 3, 4])
  })
})

describe('buildSportMix', () => {
  it('trie par temps passé et regroupe la fin en « Autres »', () => {
    const mix = buildSportMix(
      [
        workout('2026-12-01', 120, 'musculation'),
        workout('2026-12-02', 90, 'course'),
        workout('2026-12-03', 60, 'velo'),
        workout('2026-12-04', 40, 'yoga'),
        workout('2026-12-05', 30, 'natation'),
        workout('2026-12-06', 20, 'marche'),
        workout('2026-12-07', 10, 'hiit'),
      ],
      categories,
    )
    expect(mix.map((item) => item.id)).toEqual(['musculation', 'course', 'velo', 'yoga', 'natation', 'autres'])
    expect(mix[5]).toMatchObject({ label: 'Autres (2)', minutes: 30, slot: -1 })
    expect(mix.reduce((sum, item) => sum + item.share, 0)).toBeCloseTo(1)
  })

  it('garde un sixième sport nommé plutôt qu’un « Autres » d’un seul sport', () => {
    const mix = buildSportMix(
      ['course', 'musculation', 'velo', 'yoga', 'natation', 'marche'].map((id, index) => workout(`2026-12-0${index + 1}`, 60 - index, id)),
      categories,
    )
    expect(mix).toHaveLength(6)
    expect(mix.some((item) => item.id === 'autres')).toBe(false)
  })

  it('renvoie une liste vide sans séance', () => {
    expect(buildSportMix([], categories)).toEqual([])
  })
})

describe('buildWeekdayProfile', () => {
  it('additionne les minutes par jour et trouve le jour fort', () => {
    const profile = buildWeekdayProfile(
      [workout('2026-12-15', 40), workout('2026-12-08', 50), workout('2026-12-13', 30), workout('2026-01-06', 300)],
      today,
    )
    expect(profile.days[1]).toMatchObject({ label: 'Mar', minutes: 90, sessions: 2 })
    expect(profile.days[6].minutes).toBe(30)
    expect(profile.bestIndex).toBe(1)
    expect(buildWeekdayProfile([], today).bestIndex).toBe(-1)
  })
})

describe('outils', () => {
  it('produit des graduations rondes', () => {
    expect(niceTicks(203)).toEqual([0, 100, 200, 300])
    expect(niceTicks(87)).toEqual([0, 25, 50, 75, 100])
    expect(niceTicks(0)).toEqual([0])
  })

  it('formate une date en heure locale', () => {
    expect(toDateKey(new Date(2026, 0, 5, 23, 30))).toBe('2026-01-05')
  })
})

describe('axes de durée', () => {
  it('choisit un pas en heures rondes', () => {
    expect(durationTicks(175)).toEqual([0, 60, 120, 180])
    expect(durationTicks(40)).toEqual([0, 15, 30, 45])
    expect(durationTicks(0)).toEqual([0])
    expect([0, 30, 60, 90].map(formatDurationTick)).toEqual(['0', '30 min', '1 h', '1 h 30'])
  })
})
