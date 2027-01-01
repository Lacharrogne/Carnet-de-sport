import { formatDuration } from './sliderValues'
import type { PlannedWorkout } from '../types/plannedWorkout'
import type { Workout } from '../types/workout'
import { getWeekMinutes } from './achievements'
import { toDayKey, type Reminder } from './reminders'

/**
 * Rappels du sport : séance prévue aujourd'hui ou demain, et coup de pouce
 * le week-end si l'objectif de la semaine n'est pas encore atteint.
 */
export function buildSportReminders(
  plannedWorkouts: PlannedWorkout[],
  workouts: Workout[],
  weeklyTargetMinutes: number,
  now: Date = new Date(),
): Reminder[] {
  const today = toDayKey(now)
  const tomorrowDate = new Date(now)
  tomorrowDate.setDate(now.getDate() + 1)
  const tomorrow = toDayKey(tomorrowDate)
  const doneToday = workouts.some((workout) => workout.date === today)

  const reminders: Reminder[] = []

  for (const planned of plannedWorkouts.filter((item) => item.date === today)) {
    if (doneToday) break
    reminders.push({
      id: `today-${planned.id}`,
      emoji: '💪',
      text: `C’est le jour\u00a0: ${planned.title} (${formatDuration(planned.duration)})`,
      to: `/planning/${planned.id}/start`,
    })
  }

  for (const planned of plannedWorkouts.filter((item) => item.date === tomorrow)) {
    reminders.push({
      id: `tomorrow-${planned.id}`,
      emoji: '📅',
      text: `Demain\u00a0: ${planned.title} (${formatDuration(planned.duration)})`,
      to: '/planning',
    })
  }

  const isWeekend = now.getDay() === 6 || now.getDay() === 0
  const remaining = weeklyTargetMinutes - getWeekMinutes(workouts, now)
  if (isWeekend && weeklyTargetMinutes > 0 && remaining > 0) {
    reminders.push({
      id: 'weekly-goal',
      emoji: '🎯',
      text: `Encore ${remaining} min pour boucler votre objectif de la semaine`,
      to: '/workouts/new',
    })
  }

  return reminders
}
