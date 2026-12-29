import { describe, expect, it } from 'vitest'
import { packDuration, saveAdvice, unpackDuration, wholeBetween, wholeMinutes, wholeTotal } from './dbValues'
import { formatDurationInput, parseDuration } from './numberInput'

describe('durée envoyée à la base', () => {
  it('envoie toujours un entier et garde les secondes à côté', () => {
    expect(packDuration(25.38, { distance: 3.6 })).toEqual({ minutes: 25, details: { distance: 3.6, exactDuration: 25.38 } })
    expect(packDuration(45, { distance: 3.6 })).toEqual({ minutes: 45, details: { distance: 3.6 } })
    expect(packDuration(45, undefined)).toEqual({ minutes: 45, details: null })
    for (const value of [0.2, 0, 27.97, Number.NaN]) expect(Number.isInteger(wholeMinutes(value))).toBe(true)
    expect(wholeMinutes(0.2)).toBe(1)
  })

  it('relit exactement ce qui a été saisi', () => {
    for (const value of [0.2, 25.38, 27.97, 45, 61.5]) {
      const stored = packDuration(value, { distance: 5 })
      expect(unpackDuration(stored.minutes, stored.details)).toEqual({ minutes: value, details: { distance: 5 } })
    }
    expect(unpackDuration(25, packDuration(25.38, undefined).details)).toEqual({ minutes: 25.38, details: undefined })
  })

  it('ignore une durée exacte qui ne correspond plus', () => {
    expect(unpackDuration(40, { exactDuration: 25.38 })).toEqual({ minutes: 40, details: undefined })
  })

  it('réaffiche les secondes dans le champ', () => {
    for (const text of ['25:23', '27:58', '45', '61:05']) expect(formatDurationInput(parseDuration(text))).toBe(text)
    expect(formatDurationInput(59.999)).toBe('60')
    expect(formatDurationInput(undefined)).toBe('')
  })
})

describe('autres nombres entiers', () => {
  it('arrondit et borne', () => {
    expect(wholeBetween(175.5, 1, 300, 175)).toBe(176)
    expect(wholeBetween(1755, 1, 300, 175)).toBe(300)
    expect(wholeBetween(Number.NaN, 1, 300, 175)).toBe(175)
  })
  it('totalise sans annoncer un objectif trop tôt', () => {
    expect(wholeTotal(25.38 + 34.62)).toBe(60)
    expect(wholeTotal(179.6)).toBe(179)
  })
})

describe('message après un échec', () => {
  it('n’accuse la connexion que si c’est elle', () => {
    expect(saveAdvice(new TypeError('Failed to fetch'))).toContain('connexion')
    expect(saveAdvice({ code: '22P02', message: 'invalid input syntax for type integer: "25.38"' })).toContain('valeurs')
    expect(saveAdvice({ code: 'PGRST301', message: 'JWT expired' })).toContain('session')
    expect(saveAdvice(null)).toBe('Réessayez dans un instant.')
  })
})
