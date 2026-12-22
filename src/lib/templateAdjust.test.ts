import { describe, expect, it } from 'vitest'
import type { LastPerformance } from '../services/progressiveOverloadService'
import type { StrengthExercise, Workout } from '../types/workout'
import type { WorkoutTemplate } from '../types/workoutTemplate'
import {
  adjustSuggestions,
  isSuggestionActive,
  mainField,
  settingsChanged,
  settingsFromTemplate,
  valuesFromSettings,
} from './templateAdjust'

const exo = (name: string, weight = '', reps = '8'): StrengthExercise => ({
  id: name,
  name,
  sets: '4',
  reps,
  weight,
  rest: '2 min',
  notes: '',
})
const push = {
  id: 't',
  name: 'PUSH',
  category: 'musculation',
  payload: {
    title: 'PUSH',
    category: 'musculation',
    date: '',
    duration: 60,
    intensity: 'Moyenne',
    feeling: 'Bon',
    notes: 'Tempo lent',
    improvementIdea: '',
    trend: 'stable',
    details: { strengthExercises: [exo('Développé couché', '70'), exo('Dips')] },
  },
} as WorkoutTemplate
const past = [
  {
    id: '1',
    date: '2026-12-18',
    details: { strengthExercises: [exo('Développé couché', '72,5'), exo('Dips', '10')] },
  },
] as unknown as Workout[]
const last = (weight: number, reps = 8): LastPerformance => ({ date: '2026-12-18', sets: 4, reps, weight, oneRepMax: null })

describe('réglages de départ', () => {
  it('garde la charge du modèle et complète celle qui manque', () => {
    const { details } = settingsFromTemplate(push, past)
    expect(details.strengthExercises?.map((item) => item.weight)).toEqual(['70', '10'])
  })

  it('repère un changement, y compris une charge complétée', () => {
    expect(settingsChanged(push, settingsFromTemplate(push, []))).toBe(false)
    expect(settingsChanged(push, settingsFromTemplate(push, past))).toBe(true)
    expect(settingsChanged(push, { ...settingsFromTemplate(push, []), duration: '45' })).toBe(true)
  })
})

describe('propositions', () => {
  it('propose la dernière charge et un cran de plus', () => {
    expect(adjustSuggestions(last(72.5)).map((item) => item.value)).toEqual(['72,5', '75'])
    expect(adjustSuggestions(last(12)).map((item) => item.value)).toEqual(['12', '13'])
  })

  it('propose des reps au poids du corps, rien sans historique', () => {
    expect(adjustSuggestions(last(0, 12)).map((item) => `${item.field} ${item.value}`)).toEqual(['reps 12', 'reps 13'])
    expect(adjustSuggestions(null)).toEqual([])
  })

  it('reconnaît la proposition déjà choisie', () => {
    const [same] = adjustSuggestions(last(72.5))
    expect(isSuggestionActive(exo('a', '72.5 kg'), same)).toBe(true)
    expect(isSuggestionActive(exo('a', '70'), same)).toBe(false)
    const [reps] = adjustSuggestions(last(0, 8))
    expect(isSuggestionActive(exo('a', '', '8-10'), reps)).toBe(false)
  })

  it('choisit la charge ou les reps', () => {
    expect(mainField(exo('a', '70'), null)).toBe('weight')
    expect(mainField(exo('a', 'Poids du corps'), null)).toBe('reps')
    expect(mainField(exo('a'), last(0))).toBe('reps')
    expect(mainField(exo('a'), null)).toBe('weight')
  })
})

describe('séance obtenue', () => {
  it('reprend le modèle avec les réglages et la date', () => {
    const settings = settingsFromTemplate(push, past)
    const values = valuesFromSettings(push, settings, '2026-12-22')
    expect(values).toMatchObject({ title: 'PUSH', date: '2026-12-22', duration: 60, notes: 'Tempo lent' })
    expect(values.details?.strengthExercises?.[1].weight).toBe('10')
  })
})
