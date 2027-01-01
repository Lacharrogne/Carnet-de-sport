import { describe, expect, it } from 'vitest'

import type { Workout } from '../types/workout'
import { estimateOneRepMax, getLastKnownWeight } from './progressiveOverloadService'

/**
 * Le 1RM estimé sert à proposer une charge de travail : une erreur ici
 * suggérerait des poids inadaptés, avec un vrai risque de blessure.
 */
describe('estimateOneRepMax — formule d’Epley', () => {
  it('renvoie la charge elle-même sur une répétition', () => {
    expect(estimateOneRepMax(100, 1)).toBe(100)
  })

  it('applique charge × (1 + reps/30)', () => {
    // 100 × (1 + 10/30) = 133,33 → 133
    expect(estimateOneRepMax(100, 10)).toBe(133)
    // 80 × (1 + 5/30) = 93,33 → 93
    expect(estimateOneRepMax(80, 5)).toBe(93)
  })

  it('arrondit au kilo le plus proche', () => {
    expect(Number.isInteger(estimateOneRepMax(62.5, 7))).toBe(true)
  })

  it('croît avec le nombre de répétitions à charge égale', () => {
    const cinq = estimateOneRepMax(100, 5)!
    const dix = estimateOneRepMax(100, 10)!
    expect(dix).toBeGreaterThan(cinq)
  })

  it('refuse de calculer sur des valeurs absentes ou aberrantes', () => {
    expect(estimateOneRepMax(0, 10)).toBeNull()
    expect(estimateOneRepMax(100, 0)).toBeNull()
    expect(estimateOneRepMax(-50, 10)).toBeNull()
    expect(estimateOneRepMax(100, -3)).toBeNull()
  })
})

describe('dernière charge connue', () => {
  const session = (date: string, name: string, weight: string) =>
    ({ date, details: { strengthExercises: [{ id: date, name, sets: '3', reps: '8', weight, rest: '', notes: '' }] } }) as unknown as Workout

  it('remonte à la dernière séance avec une charge', () => {
    const workouts = [session('2026-12-01', 'Développé couché', '55'), session('2026-12-20', 'developpe couche', ''), session('2026-12-10', 'Développé couché', '62,5 kg')]
    expect(getLastKnownWeight(workouts, 'Développé couché')).toBe(62.5)
  })

  it('ne propose rien sans charge notée', () => {
    expect(getLastKnownWeight([session('2026-12-20', 'Dips', 'Poids du corps')], 'Dips')).toBeNull()
    expect(getLastKnownWeight([session('2026-12-20', 'Dips', '10')], 'Squat')).toBeNull()
    expect(getLastKnownWeight([], '')).toBeNull()
  })
})
