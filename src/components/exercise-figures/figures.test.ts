import { describe, expect, it } from 'vitest'

import { EXERCISE_NAMES } from '../../data/exerciseLibrary'
import { EXERCISE_FIGURES, getExerciseFigure } from './index'

describe('illustrations des exercices', () => {
  it('porte uniquement sur des noms de la bibliothèque', () => {
    for (const name of Object.keys(EXERCISE_FIGURES)) {
      expect(EXERCISE_NAMES).toContain(name)
    }
  })

  it('reste dans le cadre de 120 × 100', () => {
    for (const figure of Object.values(EXERCISE_FIGURES)) {
      for (const pose of figure) {
        const points = [pose.neck, pose.hip, ...pose.arms.flat(), ...pose.legs.flat()]
        for (const [x, y] of points) {
          expect(x).toBeGreaterThanOrEqual(0)
          expect(x).toBeLessThanOrEqual(120)
          expect(y).toBeGreaterThanOrEqual(0)
          expect(y).toBeLessThanOrEqual(100)
        }
      }
    }
  })

  it('se retrouve sans tenir compte des accents ni de la casse', () => {
    expect(getExerciseFigure('ecarte COUCHE')).toBe(EXERCISE_FIGURES['Écarté couché'])
    expect(getExerciseFigure('Squat sauté')).toBeUndefined()
  })
})
