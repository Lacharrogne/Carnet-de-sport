import { describe, expect, it } from 'vitest'
import type { Workout } from '../types/workout'
import {
  computePace,
  distanceRange,
  dropComputedPace,
  elevationRange,
  formatDistance,
  formatPace,
  lastFact,
  lastNumber,
  paceSetting,
  paceToSave,
  paceZone,
  parsePace,
} from './sportSliders'

const workout = (over: Partial<Workout>): Workout =>
  ({ id: over.date ?? 'x', title: 'Sortie', category: 'course', date: '2026-12-01', duration: 30, ...over }) as Workout

describe('allure', () => {
  it('lit les écritures courantes', () => {
    expect(parsePace('5:43/km', 'per-km')).toBe(343)
    expect(parsePace("6'20", 'per-km')).toBe(380)
    expect(parsePace('6 min/km', 'per-km')).toBe(360)
    expect(parsePace('2:00/100m', 'per-100m')).toBe(120)
    expect(parsePace('25,5 km/h', 'speed')).toBe(25.5)
    expect(parsePace('tranquille', 'per-km')).toBeNull()
    expect(parsePace('10 km/h', 'per-km')).toBeNull()
    expect(parsePace('2:30/km', 'speed')).toBeNull()
  })

  it('relit ce qu’elle écrit', () => {
    expect(formatPace(343.4, 'per-km')).toBe('5:43/km')
    expect(formatPace(359.7, 'per-km')).toBe('6:00/km')
    expect(formatPace(120, 'per-100m')).toBe('2:00/100 m')
    expect(formatPace(25.34, 'speed')).toBe('25,3 km/h')
  })

  it('se calcule avec la distance et la durée', () => {
    expect(computePace('course', 5, 30)).toBe(360)
    expect(computePace('natation', 1000, 20)).toBe(120)
    expect(computePace('velo', 30, 90)).toBe(20)
    expect(computePace('course', undefined, 30)).toBeNull()
    expect(computePace('yoga', 5, 30)).toBeNull()
    expect(computePace('course', 500, 30)).toBeNull()
  })

  it('garde l’allure saisie, sinon enregistre la calculée', () => {
    expect(paceToSave('course', { distance: 5, pace: ' 5:00/km ' }, 30)).toBe('5:00/km')
    expect(paceToSave('course', { distance: 5 }, 30)).toBe('6:00/km')
    expect(paceToSave('course', { pace: '6' }, 30)).toBe('6:00/km')
    expect(paceToSave('trail', { pace: '7:30' }, 30)).toBe('7:30/km')
    expect(paceToSave('velo', { pace: '25,5' }, 30)).toBe('25,5 km/h')
    expect(paceToSave('course', { pace: 'facile' }, 30)).toBe('facile')
    expect(paceToSave('course', { distance: 5 }, undefined)).toBeUndefined()
  })

  it('oublie une allure qui redit distance et durée, garde une vraie saisie', () => {
    expect(dropComputedPace('course', { distance: 5.6, pace: '5:43' }, 32).pace).toBeUndefined()
    expect(dropComputedPace('course', { distance: 5.6, pace: '5:00' }, 32).pace).toBe('5:00')
    expect(dropComputedPace('course', { distance: 5, pace: '6:00/km' }, 0).pace).toBe('6:00/km')
  })

  it('va plus vite vers la droite', () => {
    const run = paceSetting('course')!
    expect(paceZone(300, run).label).toBe('Rapide')
    expect(paceZone(480, run).label).toBe('Tranquille')
    expect(paceZone(30, paceSetting('velo')!).label).toBe('Rapide')
  })
})

describe('plages', () => {
  it('s’agrandit pour une longue sortie', () => {
    expect(distanceRange('course', 10)?.max).toBe(25)
    expect(distanceRange('course', 42.2)?.max).toBe(55)
    expect(elevationRange('escalade')?.max).toBe(400)
    expect(distanceRange('yoga')).toBeNull()
  })

  it('écrit la distance avec la bonne unité', () => {
    expect(formatDistance('course', 5.5)).toBe('5,5 km')
    expect(formatDistance('natation', 1500)).toBe('1 500 m')
  })
})

describe('dernière fois', () => {
  const workouts = [
    workout({ date: '2026-12-01', details: { distance: 5 } }),
    workout({ date: '2026-12-10', details: { distance: 8 } }),
    workout({ date: '2026-12-12' }),
    workout({ date: '2026-12-15', category: 'velo', details: { distance: 40 } }),
    workout({ date: '2026-12-16', category: 'escalade', details: { exercises: 'Bloc\nCotation max : 6b' } }),
  ]
  it('prend la plus récente du même sport', () => {
    expect(lastNumber('course', workouts, 'distance')).toBe(8)
    expect(lastNumber('trail', workouts, 'distance')).toBeNull()
    expect(lastFact('escalade', workouts, 'Cotation max', ['Bloc'])).toBe('6b')
  })
})
