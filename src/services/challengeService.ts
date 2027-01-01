import { getDateKey } from '../lib/dateKeys'
import { wholeTotal } from '../lib/dbValues'
import type { PlannedWorkout } from '../types/plannedWorkout'
import type { WeeklyGoal } from '../types/weeklyGoal'
import type { Workout } from '../types/workout'
import { getLongestStreak } from './personalRecordsService'
import { getStreakStats } from './streakService'

export type Challenge = {
  id: string
  icon: string
  title: string
  description: string
  progress: number
  target: number
  unit: string
  xp: number
  unlocked: boolean
}

const CARDIO_CATEGORIES: Workout['category'][] = [
  'course',
  'trail',
  'marche',
  'randonnee',
  'velo',
  'vtt',
  'natation',
  'hiit',
]

type GetChallengesParams = {
  workouts: Workout[]
  plannedWorkouts: PlannedWorkout[]
  weeklyGoal: WeeklyGoal
}

export function getChallenges({
  workouts,
  plannedWorkouts,
  weeklyGoal,
}: GetChallengesParams): Challenge[] {
  const weeklyWorkouts = getCurrentWeekWorkouts(workouts)
  const upcomingPlannedWorkouts = getUpcomingPlannedWorkouts(plannedWorkouts)
  const { currentStreak } = getStreakStats(workouts)
  // Un défi gagné le reste : la semaine finie ou la série cassée ne le reprennent pas.
  const weeks = groupByWeek(workouts)
  const longestStreak = getLongestStreak(workouts)

  const weeklyMinutes = wholeTotal(
    weeklyWorkouts.reduce((total, workout) => total + workout.duration, 0),
  )

  const totalMinutes = wholeTotal(
    workouts.reduce((total, workout) => total + workout.duration, 0),
  )

  const weeklySports = new Set(
    weeklyWorkouts.map((workout) => {
      return workout.category
    }),
  )

  const allSports = new Set(
    workouts.map((workout) => {
      return workout.category
    }),
  )

  const strengthWorkouts = workouts.filter((workout) => {
    return workout.category === 'musculation'
  })

  const cardioWorkouts = workouts.filter((workout) => {
    return CARDIO_CATEGORIES.includes(workout.category)
  })

  const hasRecord = workouts.some((workout) => {
    return workout.trend === 'record'
  })

  const hasProgress = workouts.some((workout) => {
    return workout.trend === 'progress'
  })

  const hasCardio = cardioWorkouts.length > 0

  const hasWeeklyGoal = weeklyGoal.targetMinutes > 0
  const weeklyGoalUnlocked =
    hasWeeklyGoal &&
    weeks.some(
      (week) =>
        wholeTotal(week.reduce((total, workout) => total + workout.duration, 0)) >=
        weeklyGoal.targetMinutes,
    )
  const weeklyGoalProgress = weeklyGoalUnlocked
    ? weeklyGoal.targetMinutes
    : clampProgress(weeklyMinutes, weeklyGoal.targetMinutes)
  const hasActiveWeek = weeks.some((week) => week.length >= 3)
  const hasVariedWeek = weeks.some((week) => new Set(week.map((item) => item.category)).size >= 2)

  return [
    {
      id: 'first-workout',
      icon: '🌱',
      title: 'Premier pas',
      description: 'Ajoutez votre première séance.',
      progress: clampProgress(workouts.length, 1),
      target: 1,
      unit: 'séance',
      xp: 50,
      unlocked: workouts.length >= 1,
    },
    {
      id: 'weekly-three',
      icon: '🏋️',
      title: 'Semaine active',
      description: 'Faites 3 séances dans la même semaine.',
      progress: hasActiveWeek ? 3 : clampProgress(weeklyWorkouts.length, 3),
      target: 3,
      unit: 'séances',
      xp: 150,
      unlocked: hasActiveWeek,
    },
    {
      id: 'weekly-goal',
      icon: '⚡',
      title: 'Objectif hebdo',
      description: hasWeeklyGoal
        ? 'Atteignez votre objectif de la semaine une première fois.'
        : 'Définissez un objectif hebdomadaire puis atteignez-le.',
      progress: weeklyGoalProgress,
      target: hasWeeklyGoal ? weeklyGoal.targetMinutes : 1,
      unit: hasWeeklyGoal ? 'min' : 'objectif',
      xp: 200,
      unlocked: weeklyGoalUnlocked,
    },
    {
      id: 'two-sports-week',
      icon: '🔁',
      title: 'Semaine variée',
      description: 'Pratiquez au moins 2 sports différents dans la même semaine.',
      progress: hasVariedWeek ? 2 : clampProgress(weeklySports.size, 2),
      target: 2,
      unit: 'sports',
      xp: 100,
      unlocked: hasVariedWeek,
    },
    {
      id: 'three-sports-total',
      icon: '🧭',
      title: 'Explorateur',
      description: 'Pratiquez au moins 3 sports différents au total.',
      progress: clampProgress(allSports.size, 3),
      target: 3,
      unit: 'sports',
      xp: 180,
      unlocked: allSports.size >= 3,
    },
    {
      id: 'record',
      icon: '🔥',
      title: 'Mode record',
      description: 'Enregistrez une séance marquée comme record.',
      progress: hasRecord ? 1 : 0,
      target: 1,
      unit: 'record',
      xp: 120,
      unlocked: hasRecord,
    },
    {
      id: 'progress',
      icon: '📈',
      title: 'En progression',
      description: 'Ajoutez une séance où vous sentez une progression.',
      progress: hasProgress ? 1 : 0,
      target: 1,
      unit: 'progression',
      xp: 80,
      unlocked: hasProgress,
    },
    {
      id: 'cardio',
      icon: '🫀',
      title: 'Cardio lancé',
      description: 'Ajoutez une séance cardio\u00a0: course, vélo, marche, natation ou HIIT.',
      progress: hasCardio ? 1 : 0,
      target: 1,
      unit: 'séance',
      xp: 80,
      unlocked: hasCardio,
    },
    {
      id: 'planning',
      icon: '📅',
      title: 'Préparation',
      description: 'Planifiez au moins une séance à venir.',
      progress: clampProgress(upcomingPlannedWorkouts.length, 1),
      target: 1,
      unit: 'séance prévue',
      xp: 60,
      unlocked: upcomingPlannedWorkouts.length >= 1,
    },
    {
      id: 'five-workouts',
      icon: '🏅',
      title: 'Régulier',
      description: 'Enregistrez 5 séances au total.',
      progress: clampProgress(workouts.length, 5),
      target: 5,
      unit: 'séances',
      xp: 200,
      unlocked: workouts.length >= 5,
    },
    {
      id: 'ten-workouts',
      icon: '👑',
      title: 'Machine lancée',
      description: 'Enregistrez 10 séances au total.',
      progress: clampProgress(workouts.length, 10),
      target: 10,
      unit: 'séances',
      xp: 400,
      unlocked: workouts.length >= 10,
    },
    {
      id: 'five-hundred-minutes',
      icon: '⏱️',
      title: 'Endurance',
      description: 'Atteignez 500 minutes de sport enregistrées.',
      progress: clampProgress(totalMinutes, 500),
      target: 500,
      unit: 'min',
      xp: 300,
      unlocked: totalMinutes >= 500,
    },
    {
      id: 'five-strength',
      icon: '💪',
      title: 'Force construite',
      description: 'Ajoutez 5 séances de musculation.',
      progress: clampProgress(strengthWorkouts.length, 5),
      target: 5,
      unit: 'séances',
      xp: 250,
      unlocked: strengthWorkouts.length >= 5,
    },
    {
      id: 'five-cardio',
      icon: '🫀',
      title: 'Cœur solide',
      description: 'Ajoutez 5 séances cardio.',
      progress: clampProgress(cardioWorkouts.length, 5),
      target: 5,
      unit: 'séances',
      xp: 250,
      unlocked: cardioWorkouts.length >= 5,
    },
    {
      id: 'three-planned',
      icon: '📆',
      title: 'Sportif organisé',
      description: 'Planifiez 3 séances à venir.',
      progress: clampProgress(upcomingPlannedWorkouts.length, 3),
      target: 3,
      unit: 'séances prévues',
      xp: 180,
      unlocked: upcomingPlannedWorkouts.length >= 3,
    },
    {
      id: 'two-days-streak',
      icon: '🔥',
      title: 'Série lancée',
      description: 'Atteignez une série de 2 jours.',
      progress: longestStreak >= 2 ? 2 : clampProgress(currentStreak, 2),
      target: 2,
      unit: 'jours',
      xp: 120,
      unlocked: longestStreak >= 2,
    },
    {
      id: 'three-days-streak',
      icon: '⚡',
      title: 'Rythme trouvé',
      description: 'Atteignez une série de 3 jours.',
      progress: longestStreak >= 3 ? 3 : clampProgress(currentStreak, 3),
      target: 3,
      unit: 'jours',
      xp: 220,
      unlocked: longestStreak >= 3,
    },
    {
      id: 'seven-days-streak',
      icon: '👑',
      title: 'Semaine parfaite',
      description: 'Atteignez une série de 7 jours.',
      progress: longestStreak >= 7 ? 7 : clampProgress(currentStreak, 7),
      target: 7,
      unit: 'jours',
      xp: 500,
      unlocked: longestStreak >= 7,
    },
  ]
}

/** Séances regroupées par semaine, du lundi au dimanche. */
export function groupByWeek(workouts: Workout[]): Workout[][] {
  const weeks = new Map<string, Workout[]>()
  for (const workout of workouts) {
    const [year, month, day] = workout.date.split('-').map(Number)
    const date = new Date(year, month - 1, day)
    const monday = getDateKey(new Date(year, month - 1, day - ((date.getDay() + 6) % 7)))
    weeks.set(monday, [...(weeks.get(monday) ?? []), workout])
  }
  return [...weeks.values()]
}

function clampProgress(progress: number, target: number) {
  if (target <= 0) {
    return 0
  }

  return Math.min(progress, target)
}

function getCurrentWeekWorkouts(workouts: Workout[]) {
  const today = new Date()
  const day = today.getDay()
  const differenceToMonday = day === 0 ? -6 : 1 - day

  const startOfWeek = new Date(today)
  startOfWeek.setDate(today.getDate() + differenceToMonday)
  startOfWeek.setHours(0, 0, 0, 0)

  const endOfWeek = new Date(startOfWeek)
  endOfWeek.setDate(startOfWeek.getDate() + 6)
  endOfWeek.setHours(23, 59, 59, 999)

  return workouts.filter((workout) => {
    const workoutDate = new Date(`${workout.date}T00:00:00`)

    return workoutDate >= startOfWeek && workoutDate <= endOfWeek
  })
}

function getUpcomingPlannedWorkouts(plannedWorkouts: PlannedWorkout[]) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)

  return plannedWorkouts.filter((plannedWorkout) => {
    const plannedDate = new Date(`${plannedWorkout.date}T00:00:00`)

    return plannedDate >= today
  })
}