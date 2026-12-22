import { describe, expect, it } from 'vitest'

import { EXERCISE_GROUPS, EXERCISE_NAMES } from '../../data/exerciseLibrary'
import { FLOOR_Y, FRAME_RATIO, MIN_FRAME_WIDTH, figureBounds, figureViewBox } from './figureGeometry'
import { SPORT_ACTIVITIES, SWIM_STROKES } from '../../data/sportActivities'
import type { SportCategoryId } from '../../types/workout'
import { EXERCISE_FIGURES, getActivityFigure, getExerciseFigure } from './index'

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

  it('se distingue au repos des autres exercices du même groupe', () => {
    for (const { zone, exercises } of EXERCISE_GROUPS) {
      const byPose = new Map<string, string[]>()
      for (const name of exercises) {
        const resting = JSON.stringify(getExerciseFigure(name)?.[0])
        byPose.set(resting, [...(byPose.get(resting) ?? []), name])
      }
      expect([...byPose.values()].filter((names) => names.length > 1), zone).toEqual([])
    }
  })

  it('se retrouve sans tenir compte des accents ni de la casse', () => {
    expect(getExerciseFigure('ecarte COUCHE')).toBe(EXERCISE_FIGURES['Écarté couché'])
    expect(getExerciseFigure('Exercice inventé')).toBeUndefined()
  })
})

describe('illustrations des autres sports', () => {
  const cards = [
    ...Object.entries(SPORT_ACTIVITIES).flatMap(([category, group]) =>
      group.names.map((name) => [category as SportCategoryId, name] as const),
    ),
    ...SWIM_STROKES.map((name) => ['natation', name] as const),
  ]

  it('dessine chaque carte, dans un cadre sans valeur invalide', () => {
    for (const [category, name] of cards) {
      const figure = getActivityFigure(category, name)
      expect(figure, `${category} ${name}`).toBeDefined()
      const frame = figureViewBox(figure!)
      expect(frame.every(Number.isFinite), `${category} ${name}`).toBe(true)
      expect(frame[2], `${category} ${name}`).toBeLessThan(190)
    }
  })

  it('se distingue au repos des autres cartes du même sport', () => {
    for (const [category, group] of Object.entries(SPORT_ACTIVITIES)) {
      const resting = group.names.map((name) =>
        JSON.stringify(getActivityFigure(category as SportCategoryId, name)?.[0]),
      )
      expect(new Set(resting).size, category).toBe(group.names.length)
    }
  })
})
