import { wholeTotal } from './dbValues'
import type { Workout } from '../types/workout'

/**
 * Données des graphiques de la page Progression (régularité, répartition par
 * sport, jours préférés). Fonctions pures et testées : les composants de
 * `src/components/charts/` ne font qu'afficher.
 */

const DAY_LABELS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim']
const DAY_NAMES = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche']

/** « AAAA-MM-JJ » en heure locale (jamais toISOString, qui passe en UTC). */
export function toDateKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

function fromDateKey(key: string): Date {
  const [year, month, day] = key.slice(0, 10).split('-').map(Number)
  return new Date(year, (month || 1) - 1, day || 1)
}

/** 0 = lundi … 6 = dimanche. */
export function weekdayIndex(date: Date): number {
  return (date.getDay() + 6) % 7
}

function minutesByDay(workouts: Workout[]): Map<string, { minutes: number; count: number }> {
  const byDay = new Map<string, { minutes: number; count: number }>()
  for (const workout of workouts) {
    const key = workout.date.slice(0, 10)
    const current = byDay.get(key) ?? { minutes: 0, count: 0 }
    current.minutes += Math.max(0, Number(workout.duration) || 0)
    current.count += 1
    byDay.set(key, current)
  }
  return byDay
}

/* -------------------------------------------------------------------------- */
/*  Calendrier de régularité                                                  */
/* -------------------------------------------------------------------------- */

export type CalendarDay = {
  key: string
  date: Date
  minutes: number
  count: number
  /** 0 (repos) à 4 (grosse journée). */
  level: 0 | 1 | 2 | 3 | 4
  isToday: boolean
  isFuture: boolean
}

export type ActivityCalendar = {
  /** Une colonne par semaine (lundi → dimanche), la plus ancienne d'abord. */
  weeks: CalendarDay[][]
  activeDays: number
  totalMinutes: number
  /** Plus longue suite de jours actifs consécutifs sur la période. */
  longestStreak: number
  /** Suite en cours (un jour de repos aujourd'hui ne la casse pas encore). */
  currentStreak: number
}

/** Seuils en minutes : < 30, < 60, < 90, ≥ 90. */
export function activityLevel(minutes: number): CalendarDay['level'] {
  if (minutes <= 0) return 0
  if (minutes < 30) return 1
  if (minutes < 60) return 2
  if (minutes < 90) return 3
  return 4
}

export function buildActivityCalendar(workouts: Workout[], today: Date, weekCount = 16): ActivityCalendar {
  const byDay = minutesByDay(workouts)
  const todayKey = toDateKey(today)
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate() - weekdayIndex(today) - (weekCount - 1) * 7)

  const weeks: CalendarDay[][] = []
  let activeDays = 0
  let totalMinutes = 0
  let longestStreak = 0
  let run = 0
  const pastDays: boolean[] = []

  for (let week = 0; week < weekCount; week += 1) {
    const column: CalendarDay[] = []
    for (let day = 0; day < 7; day += 1) {
      const date = new Date(start.getFullYear(), start.getMonth(), start.getDate() + week * 7 + day)
      const key = toDateKey(date)
      const isFuture = key > todayKey
      const entry = isFuture ? undefined : byDay.get(key)
      const minutes = entry?.minutes ?? 0
      const count = entry?.count ?? 0
      column.push({ key, date, minutes, count, level: activityLevel(minutes), isToday: key === todayKey, isFuture })

      if (!isFuture) {
        const active = count > 0
        pastDays.push(active)
        if (active) {
          activeDays += 1
          totalMinutes += minutes
          run += 1
          longestStreak = Math.max(longestStreak, run)
        } else {
          run = 0
        }
      }
    }
    weeks.push(column)
  }

  // Suite en cours : on remonte depuis hier si aujourd'hui est encore vide.
  let currentStreak = 0
  let index = pastDays.length - 1
  if (index >= 0 && !pastDays[index]) index -= 1
  while (index >= 0 && pastDays[index]) {
    currentStreak += 1
    index -= 1
  }

  return { weeks, activeDays, totalMinutes, longestStreak, currentStreak }
}

/* -------------------------------------------------------------------------- */
/*  Répartition par sport                                                     */
/* -------------------------------------------------------------------------- */

export type SportShare = {
  id: string
  label: string
  emoji: string
  minutes: number
  count: number
  /** Part du temps total, 0–1. */
  share: number
  /** Emplacement de couleur 0–4, ou -1 pour « Autres ». */
  slot: number
}

type CategoryInfo = { id: string; label: string; emoji: string }

/**
 * Temps passé par sport : les `maxSlots` premiers sports gardent leur nom, le
 * reste est regroupé en « Autres » (jamais plus de couleurs que de repères).
 */
export function buildSportMix(workouts: Workout[], categories: readonly CategoryInfo[], maxSlots = 5): SportShare[] {
  const totals = new Map<string, { minutes: number; count: number }>()
  for (const workout of workouts) {
    const current = totals.get(workout.category) ?? { minutes: 0, count: 0 }
    current.minutes += Math.max(0, Number(workout.duration) || 0)
    current.count += 1
    totals.set(workout.category, current)
  }

  const grandTotal = [...totals.values()].reduce((sum, item) => sum + item.minutes, 0)
  if (grandTotal <= 0) return []

  const ranked = [...totals.entries()]
    .filter(([, item]) => item.minutes > 0)
    .sort((a, b) => b[1].minutes - a[1].minutes || a[0].localeCompare(b[0]))

  const named = ranked.length > maxSlots + 1 ? ranked.slice(0, maxSlots) : ranked
  const rest = ranked.slice(named.length)

  const shares: SportShare[] = named.map(([id, item], index) => {
    const info = categories.find((category) => category.id === id)
    return {
      id,
      label: info?.label ?? 'Autre',
      emoji: info?.emoji ?? '🏅',
      minutes: item.minutes,
      count: item.count,
      share: item.minutes / grandTotal,
      slot: index,
    }
  })

  if (rest.length > 0) {
    const minutes = rest.reduce((sum, [, item]) => sum + item.minutes, 0)
    const count = rest.reduce((sum, [, item]) => sum + item.count, 0)
    shares.push({ id: 'autres', label: `Autres (${rest.length})`, emoji: '➕', minutes, count, share: minutes / grandTotal, slot: -1 })
  }

  return shares
}

/* -------------------------------------------------------------------------- */
/*  Jours préférés                                                            */
/* -------------------------------------------------------------------------- */

export type WeekdayStat = { label: string; name: string; minutes: number; sessions: number }

export type WeekdayProfile = {
  days: WeekdayStat[]
  /** Index du jour le plus chargé, -1 si aucune séance. */
  bestIndex: number
}

/** Minutes par jour de la semaine sur les `weekCount` dernières semaines. */
export function buildWeekdayProfile(workouts: Workout[], today: Date, weekCount = 12): WeekdayProfile {
  const since = new Date(today.getFullYear(), today.getMonth(), today.getDate() - weekdayIndex(today) - (weekCount - 1) * 7)
  const sinceKey = toDateKey(since)
  const todayKey = toDateKey(today)

  const days: WeekdayStat[] = DAY_LABELS.map((label, index) => ({ label, name: DAY_NAMES[index], minutes: 0, sessions: 0 }))
  for (const workout of workouts) {
    const key = workout.date.slice(0, 10)
    if (key < sinceKey || key > todayKey) continue
    const day = days[weekdayIndex(fromDateKey(key))]
    day.minutes += Math.max(0, Number(workout.duration) || 0)
    day.sessions += 1
  }

  let bestIndex = -1
  days.forEach((day, index) => {
    if (day.minutes > 0 && (bestIndex < 0 || day.minutes > days[bestIndex].minutes)) bestIndex = index
  })

  return { days, bestIndex }
}

/** Graduations « rondes » pour un axe partant de 0 (3 à 5 valeurs). */
export function niceTicks(max: number, target = 4): number[] {
  if (!(max > 0)) return [0]
  const rough = max / target
  const power = 10 ** Math.floor(Math.log10(rough))
  const step = [1, 2, 2.5, 5, 10].map((factor) => factor * power).find((candidate) => candidate >= rough) ?? rough
  const ticks: number[] = []
  for (let value = 0; value < max + step - 1e-9; value += step) ticks.push(Math.round(value * 100) / 100)
  return ticks
}

/** Graduations d'une durée en minutes : pas « humains » (15 min … 10 h). */
export function durationTicks(maxMinutes: number, maxSteps = 3): number[] {
  if (!(maxMinutes > 0)) return [0]
  const steps = [15, 30, 60, 90, 120, 180, 240, 300, 360, 480, 600, 900, 1200]
  const step = steps.find((candidate) => maxMinutes / candidate <= maxSteps) ?? Math.ceil(maxMinutes / maxSteps / 60) * 60
  const ticks: number[] = []
  for (let value = 0; value < maxMinutes + step; value += step) ticks.push(value)
  return ticks
}

/** « 0 », « 30 min », « 1 h », « 1 h 30 » pour un axe. */
export function formatDurationTick(exact: number): string {
  const minutes = wholeTotal(exact)
  if (minutes === 0) return '0'
  if (minutes < 60) return `${minutes} min`
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  return rest ? `${hours} h ${String(rest).padStart(2, '0')}` : `${hours} h`
}
