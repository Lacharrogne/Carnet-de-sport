import { SPORT_CATEGORIES } from '../../data/sportOptions'
import { type WeeklyBucket } from '../../services/workoutTrendsService'
import { type ChartPoint } from '../charts/WeeklyBarChart'
import type { StrengthExercise } from '../../types/workout'

export type TrendMetric = 'minutes' | 'sessions' | 'distance' | 'strength' | 'calories'

export type ProgressTab = 'overview' | 'progression' | 'rewards'

export type Badge = {
  icon: string
  title: string
  description: string
  unlocked: boolean
}

export type CategoryStat = (typeof SPORT_CATEGORIES)[number] & {
  count: number
  duration: number
  distance: number
  elevation: number
  strengthVolume: number
}

export function buildTrendPoints(
  weeks: WeeklyBucket[],
  metric: TrendMetric,
): ChartPoint[] {
  return weeks.map((week) => {
    const value =
      metric === 'minutes'
        ? week.minutes
        : metric === 'sessions'
          ? week.sessions
          : metric === 'distance'
            ? Math.round(week.distanceKm * 10) / 10
            : metric === 'calories'
              ? week.calories
              : week.strengthVolume

    return {
      label: week.shortLabel,
      fullLabel: week.longLabel,
      value,
    }
  })
}

export function formatMetricValue(metric: TrendMetric, value: number) {
  if (metric === 'sessions') {
    return `${value}`
  }

  if (metric === 'distance') {
    return `${formatNumber(value, 1)} km`
  }

  if (metric === 'strength') {
    return `${formatNumber(value)} kg`
  }

  if (metric === 'calories') {
    return `${formatNumber(value)} kcal`
  }

  return formatCompactDuration(value)
}

export function formatCompactDuration(minutes: number) {
  if (minutes <= 0) {
    return '0'
  }

  if (minutes < 60) {
    return `${Math.round(minutes)} min`
  }

  const hours = Math.floor(minutes / 60)
  const remainingMinutes = Math.round(minutes % 60)

  return remainingMinutes === 0
    ? `${hours} h`
    : `${hours}h${String(remainingMinutes).padStart(2, '0')}`
}

export function getTrendCaption(metric: TrendMetric) {
  if (metric === 'sessions') {
    return 'Nombre de séances'
  }

  if (metric === 'distance') {
    return 'Distance parcourue (course, vélo, marche, rando)'
  }

  if (metric === 'strength') {
    return 'Volume de musculation (kg soulevés)'
  }

  if (metric === 'calories') {
    return 'Calories brûlées estimées'
  }

  return 'Minutes d’activité'
}

export function getCategoryMetaItems(category: CategoryStat) {
  const items = [
    `${category.count} séance${category.count > 1 ? 's' : ''}`,
    formatDuration(category.duration),
  ]

  if (category.distance > 0) {
    items.push(formatDistanceForCategory(category.id, category.distance))
  }

  if (category.elevation > 0) {
    items.push(`${formatNumber(category.elevation)} m D+`)
  }

  if (category.strengthVolume > 0) {
    items.push(`${formatNumber(category.strengthVolume)} kg`)
  }

  return items
}

export function getTotalStrengthVolume(exercises: StrengthExercise[]) {
  return exercises.reduce((total, exercise) => {
    return total + getExerciseVolume(exercise)
  }, 0)
}

export function getExerciseVolume(exercise: StrengthExercise) {
  const sets = parseSportNumber(exercise.sets)
  const reps = parseSportNumber(exercise.reps)
  const weight = parseSportNumber(exercise.weight)

  if (!sets || !reps || !weight) {
    return 0
  }

  return sets * reps * weight
}

export function parseSportNumber(value: string | number | null | undefined) {
  if (value === null || value === undefined) {
    return 0
  }

  const normalizedValue = String(value).trim().replace(',', '.')
  const match = normalizedValue.match(/\d+(\.\d+)?/)

  if (!match) {
    return 0
  }

  return Number(match[0])
}

export function formatGlobalDistance(distanceKm: number, swimmingMeters: number) {
  if (distanceKm <= 0 && swimmingMeters <= 0) {
    return '—'
  }

  if (distanceKm > 0 && swimmingMeters > 0) {
    return `${formatNumber(distanceKm, 1)} km + ${formatNumber(
      swimmingMeters,
    )} m`
  }

  if (distanceKm > 0) {
    return `${formatNumber(distanceKm, 1)} km`
  }

  return `${formatNumber(swimmingMeters)} m`
}

export function formatDistanceForCategory(categoryId: string, distance: number) {
  if (categoryId === 'natation') {
    return `${formatNumber(distance)} m`
  }

  return `${formatNumber(distance, 1)} km`
}

export function formatDuration(minutes: number) {
  if (minutes < 60) {
    return `${minutes} min`
  }

  const hours = Math.floor(minutes / 60)
  const remainingMinutes = minutes % 60

  if (remainingMinutes === 0) {
    return `${hours} h`
  }

  return `${hours} h ${remainingMinutes} min`
}

export function formatDate(date: string) {
  return new Intl.DateTimeFormat('fr-FR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(new Date(`${date}T00:00:00`))
}

export function formatNumber(value: number, maximumFractionDigits = 0) {
  return new Intl.NumberFormat('fr-FR', {
    maximumFractionDigits,
  }).format(value)
}

export function getAutomaticAdvice({
  totalWorkouts,
  progressCount,
  regressCount,
  plannedWorkoutsCount,
  weeklyGoalProgress,
}: {
  totalWorkouts: number
  progressCount: number
  regressCount: number
  plannedWorkoutsCount: number
  weeklyGoalProgress: number
}) {
  if (totalWorkouts === 0) {
    return 'Ajoute ta première séance pour commencer à générer des conseils personnalisés.'
  }

  if (plannedWorkoutsCount === 0) {
    return 'Tu as déjà des séances enregistrées. Planifie maintenant tes prochaines séances pour garder une vraie régularité.'
  }

  if (weeklyGoalProgress >= 100) {
    return 'Objectif hebdomadaire atteint. Tu peux maintenir le rythme ou prévoir une séance plus légère pour bien récupérer.'
  }

  if (regressCount > progressCount) {
    return 'Tu as plus de séances en régression qu’en progression. Prévois une séance plus légère ou un jour de repos pour mieux récupérer.'
  }

  if (totalWorkouts < 3) {
    return 'Ajoute encore quelques séances pour obtenir une analyse plus précise de ta progression.'
  }

  return 'Ta progression est positive. Continue à garder une bonne régularité et note ce que tu peux améliorer après chaque séance.'
}

export function getTodayDate() {
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  return today
}

export function getStartOfWeek() {
  const today = getTodayDate()
  const day = today.getDay()
  const diff = day === 0 ? -6 : 1 - day

  const startOfWeek = new Date(today)
  startOfWeek.setDate(today.getDate() + diff)
  startOfWeek.setHours(0, 0, 0, 0)

  return startOfWeek
}

export function getEndOfWeek() {
  const startOfWeek = getStartOfWeek()
  const endOfWeek = new Date(startOfWeek)

  endOfWeek.setDate(startOfWeek.getDate() + 6)
  endOfWeek.setHours(23, 59, 59, 999)

  return endOfWeek
}

export function getDateFromString(date: string) {
  return new Date(`${date}T00:00:00`)
}
