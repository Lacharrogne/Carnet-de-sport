import { describe, expect, it } from 'vitest'
import { summarizeExercise } from './exerciseSummary'

const base = { id: 'a', name: 'Développé couché', sets: '', reps: '', weight: '', rest: '', notes: '' }

describe('summarizeExercise', () => {
  it('assemble séries, répétitions, charge et repos', () => {
    expect(
      summarizeExercise({ ...base, sets: '4', reps: '8', weight: '70', rest: '2 min' }),
    ).toBe('4 × 8 · 70 kg · repos 2 min')
  })

  it('garde une charge déjà écrite avec son unité', () => {
    expect(summarizeExercise({ ...base, sets: '3', reps: '10', weight: 'poids du corps' })).toBe(
      '3 × 10 · poids du corps',
    )
    expect(summarizeExercise({ ...base, weight: '22,5 kg' })).toBe('22,5 kg')
  })

  it('gère les champs partiels', () => {
    expect(summarizeExercise({ ...base, sets: '1' })).toBe('1 série')
    expect(summarizeExercise({ ...base, sets: '3' })).toBe('3 séries')
    expect(summarizeExercise({ ...base, reps: '12' })).toBe('12 reps')
    expect(summarizeExercise(base)).toBe('')
  })
})
