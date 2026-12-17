import { describe, expect, it } from 'vitest'
import { buildFirstSteps, buildQuickStarts, shouldShowFirstSteps } from './firstSteps'

const fresh = { workoutCount: 0, plannedCount: 0, goalMinutes: 180, defaultGoalMinutes: 180 }

describe('buildFirstSteps', () => {
  it('ne coche rien pour un compte tout neuf', () => {
    expect(buildFirstSteps(fresh).map((step) => step.done)).toEqual([false, false, false])
  })

  it('coche chaque étape d’après les données', () => {
    const steps = buildFirstSteps({ workoutCount: 1, plannedCount: 2, goalMinutes: 120, defaultGoalMinutes: 180 })
    expect(steps.every((step) => step.done)).toBe(true)
  })
})

describe('shouldShowFirstSteps', () => {
  it('se cache une fois tout fait, ou si on la ferme', () => {
    const allDone = buildFirstSteps({ workoutCount: 1, plannedCount: 1, goalMinutes: 90, defaultGoalMinutes: 180 })
    expect(shouldShowFirstSteps(allDone, false)).toBe(false)
    expect(shouldShowFirstSteps(buildFirstSteps(fresh), true)).toBe(false)
    expect(shouldShowFirstSteps(buildFirstSteps(fresh), false)).toBe(true)
  })
})

describe('buildQuickStarts', () => {
  it('prépare des séances datées du jour, prêtes à enregistrer', () => {
    const starts = buildQuickStarts('2026-12-17')
    expect(starts).toHaveLength(3)
    for (const start of starts) {
      expect(start.values.date).toBe('2026-12-17')
      expect(start.values.duration).toBeGreaterThan(0)
      expect(start.values.title).not.toBe('')
    }
  })
})
