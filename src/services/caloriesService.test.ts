import { describe, expect, it } from 'vitest'

import {
  describeFormula,
  estimateWorkoutCalories,
  formatCalorieRange,
  getCalorieTarget,
  getMaintenanceCalories,
  getTotalCalories,
} from './caloriesService'
import type { ActivityLevel, HealthProfile } from '../types/health'
import type { Workout } from '../types/workout'

const seance = (patch: Partial<Workout> = {}): Workout =>
  ({
    category: 'Course',
    intensity: 'Moyenne',
    duration: 60,
    date: '2026-09-04',
    ...patch,
  }) as unknown as Workout

/**
 * Estimation : kcal ≈ MET × facteur d'intensité × poids(kg) × durée(h).
 * Les valeurs exactes dépendent du barème MET ; on vérifie ici les
 * comportements qui doivent rester vrais quel que soit le barème.
 */
describe('estimateWorkoutCalories', () => {
  it('renvoie un nombre entier positif sur une séance normale', () => {
    const kcal = estimateWorkoutCalories(seance(), 70)
    expect(kcal).toBeGreaterThan(0)
    expect(Number.isInteger(kcal)).toBe(true)
  })

  it('croît proportionnellement à la durée', () => {
    const uneHeure = estimateWorkoutCalories(seance({ duration: 60 }), 70)
    const deuxHeures = estimateWorkoutCalories(seance({ duration: 120 }), 70)
    expect(deuxHeures).toBe(uneHeure * 2)
  })

  it('croît avec le poids de la personne', () => {
    expect(estimateWorkoutCalories(seance(), 90)).toBeGreaterThan(
      estimateWorkoutCalories(seance(), 60),
    )
  })

  it('classe les intensités dans le bon ordre', () => {
    const facile = estimateWorkoutCalories(seance({ intensity: 'Facile' }), 70)
    const moyenne = estimateWorkoutCalories(seance({ intensity: 'Moyenne' }), 70)
    const difficile = estimateWorkoutCalories(seance({ intensity: 'Difficile' }), 70)
    expect(facile).toBeLessThan(moyenne)
    expect(moyenne).toBeLessThan(difficile)
  })

  it('renvoie 0 plutôt qu’un chiffre absurde si le poids est inconnu', () => {
    expect(estimateWorkoutCalories(seance(), 0)).toBe(0)
    expect(estimateWorkoutCalories(seance(), -70)).toBe(0)
  })

  it('renvoie 0 pour une séance de durée nulle', () => {
    expect(estimateWorkoutCalories(seance({ duration: 0 }), 70)).toBe(0)
  })

  it('retombe sur une valeur par défaut pour une catégorie inconnue', () => {
    const kcal = estimateWorkoutCalories(
      seance({ category: 'Chasse au trésor' as Workout['category'] }),
      70,
    )
    expect(kcal).toBeGreaterThan(0)
  })
})

describe('getTotalCalories', () => {
  it('additionne les séances', () => {
    const une = estimateWorkoutCalories(seance(), 70)
    expect(getTotalCalories([seance(), seance()], 70)).toBe(une * 2)
  })

  it('vaut 0 sans aucune séance', () => {
    expect(getTotalCalories([], 70)).toBe(0)
  })
})

describe('dépense quotidienne selon la formule choisie', () => {
  // 10 × 70 + 6,25 × 175 − 5 × 25 = 1 668,75, puis −161 ou +5, puis × 1,55.
  const profile = (values: Partial<HealthProfile> = {}): HealthProfile => ({
    height: 175, weight: 70, age: 25, goal: 'bien-etre', activityLevel: 'modere', goalWeight: 0, calorieFormula: null, ...values,
  })
  const plain = (text: string) => text.replace(/\s/g, ' ')

  it('femme, homme, ou fourchette entre les deux sans réponse', () => {
    expect(getMaintenanceCalories(profile({ calorieFormula: 'femme' }))).toEqual({ low: 2337, high: 2337 })
    expect(getMaintenanceCalories(profile({ calorieFormula: 'homme' }))).toEqual({ low: 2594, high: 2594 })
    expect(getMaintenanceCalories(profile())).toEqual({ low: 2337, high: 2594 })
  })

  it.each<[ActivityLevel, number, number]>([
    ['sedentaire', 1809, 2009], ['leger', 2073, 2301], ['modere', 2337, 2594], ['actif', 2601, 2887], ['tres-actif', 2865, 3180],
  ])('l’écart suit le niveau d’activité : %s', (activityLevel, low, high) => {
    expect(getMaintenanceCalories(profile({ activityLevel }))).toEqual({ low, high })
  })

  it('la cible suit la même formule, sans descendre sous 1 000 kcal', () => {
    expect(getCalorieTarget(profile({ goal: 'perte-de-poids' })).target).toEqual({ low: 1937, high: 2194 })
    expect(getCalorieTarget(profile({ goal: 'prise-de-muscle', calorieFormula: 'femme' })).target).toEqual({ low: 2637, high: 2637 })
    expect(getCalorieTarget(profile({ goal: 'perte-de-poids', height: 140, weight: 35, age: 80, activityLevel: 'sedentaire' })).target.low).toBe(1000)
  })

  it('écrit un seul chiffre ou une fourchette, et dit d’où il vient', () => {
    expect(plain(formatCalorieRange({ low: 2594, high: 2594 }))).toBe('2 594 kcal')
    expect(plain(formatCalorieRange({ low: 2337, high: 2594 }))).toBe('2 337 à 2 594 kcal')
    expect(describeFormula(profile({ calorieFormula: 'femme' }))).toContain('pour une femme, choisie dans votre profil')
    expect(describeFormula(profile({ calorieFormula: 'homme' }))).toContain('pour un homme, choisie dans votre profil')
    expect(describeFormula(profile())).toContain('choisissez une formule')
  })
})
