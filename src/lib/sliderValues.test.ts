import { describe, expect, it } from 'vitest'
import {
  compareToLast,
  displayRest,
  displayWeight,
  firstNumberIn,
  formatDuration,
  formatRest,
  frenchNumber,
  parseRest,
  repsZone,
  restZone,
  snapToStep,
  textSaysMore,
  weightRange,
} from './sliderValues'
import { parseRestSeconds } from './liveSession'

describe('valeurs des curseurs', () => {
  it('lit le premier nombre, virgule comprise', () => {
    expect(firstNumberIn('8-10')).toBe(8)
    expect(firstNumberIn('62,5 kg')).toBe(62.5)
    expect(firstNumberIn('max')).toBeNull()
  })

  it('cale sur le pas et les bornes', () => {
    expect(snapToStep(63.7, 0, 100, 2.5)).toBe(62.5)
    expect(snapToStep(-4, 0, 100, 2.5)).toBe(0)
    expect(snapToStep(500, 15, 300, 15)).toBe(300)
    expect(snapToStep(0.3, 0, 1, 0.1)).toBe(0.3)
  })

  it('écrit les nombres à la française', () => {
    expect(frenchNumber(62.5)).toBe('62,5')
    expect(frenchNumber(60)).toBe('60')
  })

  it('lit et écrit le repos', () => {
    expect(parseRest('2 min')).toBe(120)
    expect(parseRest('1 min 30')).toBe(90)
    expect(parseRest("1'30")).toBe(90)
    expect(parseRest('45 s')).toBe(45)
    expect(parseRest('')).toBeNull()
    expect(formatRest(90)).toBe('1 min 30')
    expect(formatRest(120)).toBe('2 min')
    expect(formatRest(45)).toBe('45 s')
    expect(formatRest(75)).toBe('1 min 15')
  })

  it('écrit un repos que la séance en direct relit à l’identique', () => {
    for (let seconds = 15; seconds <= 300; seconds += 15) {
      expect(parseRestSeconds(formatRest(seconds))).toBe(seconds)
    }
  })

  it('écrit la durée en heures au-delà de 60 min', () => {
    expect(formatDuration(45)).toBe('45 min')
    expect(formatDuration(90)).toBe('1 h 30')
    expect(formatDuration(120)).toBe('2 h')
  })

  it('adapte la plage de charge à la dernière fois', () => {
    expect(weightRange(null)).toEqual({ max: 40, step: 1 })
    expect(weightRange(12)).toEqual({ max: 40, step: 1 })
    expect(weightRange(80)).toEqual({ max: 130, step: 2.5 })
    expect(weightRange(500).max).toBe(400)
  })

  it('donne le repère de chaque zone', () => {
    expect(repsZone(3).label).toBe('Force')
    expect(repsZone(10).label).toBe('Prise de muscle')
    expect(repsZone(20).label).toBe('Endurance')
    expect(restZone(30).tone).toBe('calm')
    expect(restZone(180).tone).toBe('hot')
  })

  it('n’affiche le texte tapé que s’il dit plus que le curseur', () => {
    expect(textSaysMore('72.5', 72.5, '72,5 kg')).toBe(false)
    expect(textSaysMore('70 kg', 70, '70 kg')).toBe(false)
    expect(textSaysMore('90', 90, '1 min 30')).toBe(false)
    expect(textSaysMore('1 min 30', 90, '1 min 30')).toBe(false)
    expect(textSaysMore('2min', 120, '2 min')).toBe(false)
    expect(textSaysMore('8-10', 8, '8 reps')).toBe(true)
    expect(textSaysMore('27:58', 30, '30 min')).toBe(true)
    expect(textSaysMore('300', 240, '4 h')).toBe(true)
  })

  it('affiche repos et charge notés à la main sans contresens', () => {
    expect(displayRest('90')).toBe('1 min 30')
    expect(displayRest('2')).toBe('2 min')
    expect(displayRest('2 min')).toBe('2 min')
    expect(displayRest('')).toBe('—')
    expect(displayWeight('0')).toBe('Poids du corps')
    expect(displayWeight('62.5')).toBe('62,5 kg')
    expect(displayWeight('70 kg')).toBe('70 kg')
    expect(displayWeight('Poids du corps')).toBe('Poids du corps')
  })

  it('compare avec la dernière fois', () => {
    expect(compareToLast(62.5, 60)).toBe('more')
    expect(compareToLast(60, 60)).toBe('same')
    expect(compareToLast(50, 60)).toBe('less')
    expect(compareToLast(50, null)).toBeNull()
  })
})
