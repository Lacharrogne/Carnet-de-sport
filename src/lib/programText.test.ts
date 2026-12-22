import { describe, expect, it } from 'vitest'
import {
  buildProgram,
  formatInterval,
  intervalSeconds,
  parseInterval,
  parseProgram,
  programOneLine,
  toggleName,
} from './programText'

const KNOWN = ['Footing', 'Fractionné', 'Côtes']

describe('programme en texte', () => {
  it('sépare cartes, réglages et texte libre, puis redonne le même texte', () => {
    const text = "Fractionné, Côtes\nFormat : 8 tours, 40 s d'effort, 20 s de repos\nBien s'échauffer."
    const program = parseProgram(text, KNOWN)
    expect(program.activities).toEqual(['Fractionné', 'Côtes'])
    expect(program.facts.Format).toBe("8 tours, 40 s d'effort, 20 s de repos")
    expect(program.notes).toBe("Bien s'échauffer.")
    expect(buildProgram(program)).toBe(text)
  })

  it('laisse un ancien texte libre intact', () => {
    for (const text of ['Échauffement, fractionné 8 x 400 m', 'Footing puis gainage\nNote : ok', '\n', ' a ', 'Côtes\n\n']) {
      const program = parseProgram(text, KNOWN)
      expect(buildProgram(program)).toBe(text)
    }
    expect(parseProgram('Échauffement, fractionné 8 x 400 m', KNOWN).activities).toEqual([])
  })

  it('reconnaît une carte tapée sans accent', () => {
    expect(parseProgram('cotes, footing', KNOWN).activities).toEqual(['Côtes', 'Footing'])
    expect(parseProgram(undefined, KNOWN)).toEqual({ activities: [], facts: {}, notes: '' })
  })

  it('ajoute puis retire un nom', () => {
    expect(toggleName(['Dos'], 'Bras')).toEqual(['Dos', 'Bras'])
    expect(toggleName(['épaules', 'Dos'], 'Épaules')).toEqual(['Dos'])
  })

  it('tient sur une ligne pour les cartes', () => {
    expect(programOneLine('Footing\n\nTranquille ')).toBe('Footing · Tranquille')
  })
})

describe('intervalles', () => {
  it('fait l’aller-retour, même au-delà de la minute et sans repos', () => {
    for (const interval of [
      { rounds: 8, work: 40, rest: 20 },
      { rounds: 1, work: 90, rest: 120 },
      { rounds: 5, work: 60, rest: 0 },
    ]) {
      expect(parseInterval(formatInterval(interval))).toEqual(interval)
    }
    expect(formatInterval({ rounds: 6, work: 90, rest: 60 })).toBe("6 tours, 1 min 30 d'effort, 1 min de repos")
    expect(parseInterval('à voir')).toBeNull()
    expect(parseInterval(undefined)).toBeNull()
  })

  it('compte la durée totale', () => {
    expect(intervalSeconds({ rounds: 8, work: 40, rest: 20 })).toBe(480)
    expect(intervalSeconds({ rounds: 3, work: 40, rest: 20 }, 5)).toBe(900)
  })
})
