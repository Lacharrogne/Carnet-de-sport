import { describe, expect, it } from 'vitest'

import { EXERCISE_NAMES } from '../../data/exerciseLibrary'
import { FLOOR_Y, FRAME_RATIO, MIN_FRAME_WIDTH, figureBounds, figureViewBox } from './figureGeometry'
import { EXERCISE_FIGURES, getExerciseFigure } from './index'

describe('illustrations des exercices', () => {
  it('porte uniquement sur des noms de la bibliothèque', () => {
    for (const name of Object.keys(EXERCISE_FIGURES)) {
      expect(EXERCISE_NAMES).toContain(name)
    }
  })

  it('couvre toute la bibliothèque', () => {
    for (const name of EXERCISE_NAMES) {
      expect(getExerciseFigure(name), name).toBeDefined()
    }
  })

  it('cadre chaque illustration aux proportions des cartes, sol en bas', () => {
    for (const [name, figure] of Object.entries(EXERCISE_FIGURES)) {
      const [x, y, width, height] = figureViewBox(figure)
      const box = figureBounds(figure)
      expect(width / height, name).toBeCloseTo(FRAME_RATIO, 5)
      expect(width, name).toBeGreaterThanOrEqual(MIN_FRAME_WIDTH)
      expect(x, name).toBeLessThanOrEqual(box.minX)
      expect(x + width, name).toBeGreaterThanOrEqual(box.maxX)
      expect(y, name).toBeLessThanOrEqual(box.minY)
      expect(y + height, name).toBeCloseTo(box.maxY, 5)
      expect(box.maxY, name).toBeGreaterThanOrEqual(FLOOR_Y)
    }
  })

  it('se retrouve sans tenir compte des accents ni de la casse', () => {
    expect(getExerciseFigure('ecarte COUCHE')).toBe(EXERCISE_FIGURES['Écarté couché'])
    expect(getExerciseFigure('Exercice inventé')).toBeUndefined()
  })
})
