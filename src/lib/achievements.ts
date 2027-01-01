import { getDateKey as toDateKey } from './dateKeys'
import { getStreakStats } from '../services/streakService'
import type { Workout } from '../types/workout'
import { crossedThreshold, reachedMilestone, type Celebration } from './playful'

/** Paliers de séances au total qui méritent une fête. */
export const WORKOUT_COUNT_MILESTONES = [10, 25, 50, 100, 200, 365, 500]

/** Paliers de jours d'affilée qui méritent une fête. */
export const STREAK_MILESTONES = [3, 7, 14, 30, 60, 100]

/** Minutes de sport de la semaine en cours (du lundi au dimanche). */
export function getWeekMinutes(workouts: Workout[], today: Date = new Date()) {
  const start = new Date(today)
  const day = start.getDay()
  start.setDate(start.getDate() + (day === 0 ? -6 : 1 - day))
  const end = new Date(start)
  end.setDate(start.getDate() + 6)
  const startKey = toDateKey(start)
  const endKey = toDateKey(end)

  return workouts
    .filter((workout) => workout.date >= startKey && workout.date <= endKey)
    .reduce((total, workout) => total + (Number(workout.duration) || 0), 0)
}

/**
 * Choisit la réussite à fêter après l'ajout d'une séance (une seule à la
 * fois, la plus marquante d'abord) : objectif de la semaine, série de jours,
 * puis nombre total de séances. Renvoie null s'il n'y a rien à fêter.
 */
export function pickWorkoutCelebration(
  before: Workout[],
  after: Workout[],
  weeklyTargetMinutes: number,
  today: Date = new Date(),
): Celebration | null {
  if (
    crossedThreshold(
      getWeekMinutes(before, today),
      getWeekMinutes(after, today),
      weeklyTargetMinutes,
    )
  ) {
    return {
      title: 'Objectif de la semaine atteint\u00a0!',
      message: `${weeklyTargetMinutes} minutes au compteur. Beau travail\u00a0!`,
      emojis: ['🎯', '💪', '🏆', '⚡'],
    }
  }

  const streak = reachedMilestone(
    getStreakStats(before).currentStreak,
    getStreakStats(after).currentStreak,
    STREAK_MILESTONES,
  )
  if (streak) {
    return {
      title: `${streak} jours d'affilée\u00a0!`,
      message: 'Votre série continue, bravo\u00a0!',
      emojis: ['🔥', '💪', '⚡'],
    }
  }

  const count = reachedMilestone(before.length, after.length, WORKOUT_COUNT_MILESTONES)
  if (count) {
    return {
      title: `${count} séances\u00a0!`,
      message: 'Un sacré palier. Bravo à vous\u00a0!',
      emojis: ['🏆', '🎉', '💪', '⭐'],
    }
  }

  return null
}
