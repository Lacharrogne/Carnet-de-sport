import type { WorkoutFormValues } from '../types/workout'

/**
 * Premiers pas d'un nouveau sportif : trois étapes simples, cochées
 * automatiquement à partir des données, et trois séances « express »
 * préremplies pour noter sa première séance en deux tapes.
 */

export type FirstStep = {
  id: 'workout' | 'plan' | 'goal'
  emoji: string
  title: string
  description: string
  to: string
  done: boolean
}

export const FIRST_STEPS_DISMISSED_KEY = 'cs-first-steps-dismissed'

export function buildFirstSteps({
  workoutCount,
  plannedCount,
  goalMinutes,
  defaultGoalMinutes,
}: {
  workoutCount: number
  plannedCount: number
  goalMinutes: number
  defaultGoalMinutes: number
}): FirstStep[] {
  return [
    {
      id: 'workout',
      emoji: '🏁',
      title: 'Notez votre première séance',
      description: 'Même une petite marche compte\u00a0: c’est le point de départ de votre progression.',
      to: '/workouts/new',
      done: workoutCount > 0,
    },
    {
      id: 'goal',
      emoji: '🎯',
      title: 'Choisissez votre objectif de la semaine',
      description: 'Combien de minutes voulez-vous bouger\u00a0? Ajustez-le à votre rythme.',
      to: '#objectif',
      done: goalMinutes !== defaultGoalMinutes,
    },
    {
      id: 'plan',
      emoji: '📅',
      title: 'Planifiez votre prochaine séance',
      description: 'Un créneau posé à l’avance, c’est une séance à moitié faite.',
      to: '/planning',
      done: plannedCount > 0,
    },
  ]
}

/** La carte reste visible tant qu'il reste une étape, sauf si on la ferme. */
export function shouldShowFirstSteps(steps: FirstStep[], dismissed: boolean) {
  return !dismissed && steps.some((step) => !step.done)
}

export type QuickStart = { id: string; emoji: string; label: string; values: WorkoutFormValues }

export function buildQuickStarts(today: string): QuickStart[] {
  const base = {
    date: today,
    intensity: 'Moyenne',
    feeling: 'Bon',
    notes: '',
    improvementIdea: '',
    trend: 'first',
  } as const

  return [
    {
      id: 'marche',
      emoji: '🚶',
      label: 'Marche · 30 min',
      values: { ...base, title: 'Marche', category: 'marche', duration: 30, intensity: 'Facile' },
    },
    {
      id: 'course',
      emoji: '🏃',
      label: 'Course · 30 min',
      values: { ...base, title: 'Footing', category: 'course', duration: 30 },
    },
    {
      id: 'musculation',
      emoji: '🏋️',
      label: 'Renfo · 45 min',
      values: { ...base, title: 'Renforcement', category: 'musculation', duration: 45 },
    },
  ]
}
