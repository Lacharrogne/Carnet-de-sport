import { describe, expect, it } from 'vitest'
import { EXERCISE_NAMES } from '../data/exerciseLibrary'
import type { StrengthExercise, Workout } from '../types/workout'
import { formatLastPerformance, getLastPerformance, getOverloadSuggestion } from '../services/progressiveOverloadService'
import { getPlannedExerciseVolume } from '../components/planning/planningHelpers'
import { ASSISTED_NAMES, displayLoad, isAssisted, lessAssistance, loadZone } from './assistance'
import { bodyweightHint, bodyweightShare, effectiveLoad, withBodyweightLoads } from './bodyweightLoad'
import { summarizeExercise as summarizeLive } from './liveSession'
import { adjustSuggestions } from './templateAdjust'

const pullUps = (weight: string, reps = '8'): StrengthExercise => ({
  id: 'p', name: 'Tractions assistées', sets: '3', reps, weight, rest: '', notes: '',
})
const workout = (exercise: StrengthExercise) =>
  ({ id: 'w', date: '2026-12-20', category: 'musculation', details: { strengthExercises: [exercise] } }) as unknown as Workout
const weighIn = [{ id: 'a', date: '2026-12-01', weight: 70 }]
const loadOf = (weight: string, entries = weighIn) =>
  withBodyweightLoads(workout(pullUps(weight)), entries, 0).details?.strengthExercises?.[0].weight

describe('machines à assistance', () => {
  it('sont dans la bibliothèque et comptent comme du poids du corps', () => {
    for (const name of ASSISTED_NAMES) {
      expect(EXERCISE_NAMES).toContain(name)
      expect(bodyweightShare(name)).not.toBeNull()
    }
    expect(isAssisted('tractions assistees')).toBe(true)
    expect(isAssisted('Tractions')).toBe(false)
  })

  it('soulèvent le poids du corps moins l’aide', () => {
    expect(effectiveLoad('Tractions assistées', '25', 70)).toBe(45)
    expect(effectiveLoad('Dips assistés', '20', 70)).toBe(46.5)
    expect(effectiveLoad('Tractions assistées', '0', 70)).toBe(70)
    expect(effectiveLoad('Tractions assistées', '90', 70)).toBe(0)
    expect(loadOf('25')).toBe('45')
    expect(loadOf('20')).toBe('50')
  })

  it('ne comptent jamais l’aide comme une charge quand le poids ou l’aide manque', () => {
    expect(loadOf('25', [])).toBe('')
    expect(loadOf('')).toBe('')
    expect(effectiveLoad('Tractions assistées', '25', 0)).toBe(0)
    expect(getPlannedExerciseVolume(pullUps('25'))).toBe(0)
  })

  it('s’affichent en aide, avec la charge réelle à côté', () => {
    expect(displayLoad(pullUps('25'))).toBe("25 kg d'aide")
    expect(displayLoad(pullUps('0'))).toBe('Sans aide')
    expect(displayLoad(pullUps(''))).toBe('—')
    expect(displayLoad({ name: 'Squat', weight: '80' })).toBe('80 kg')
    expect(bodyweightHint(pullUps('25'), pullUps('45'))).toBe('≈ 45 kg soulevés')
    expect(bodyweightHint(pullUps('25'), pullUps(''))).toBeNull()
  })

  it('progressent en enlevant de l’aide', () => {
    const last = getLastPerformance([workout(pullUps('25'))], 'Tractions assistées')!
    expect(last.oneRepMax).toBeNull()
    expect(formatLastPerformance(last)).toBe("3 × 8 avec 25 kg d'aide")
    expect(getOverloadSuggestion(last)).toContain("5 kg d'aide en moins")
    expect(adjustSuggestions(last).map((item) => item.value)).toEqual(['25', '20'])
    expect(lessAssistance(3)).toBe(0)
    expect(adjustSuggestions({ ...last, weight: 3 })[1]).toMatchObject({ label: 'Essayer sans aide', value: '0' })
    expect(loadZone(20, 25, true)?.label).toContain('en moins')
    expect(loadZone(0, 25, true)?.tone).toBe('hot')
    expect(loadZone(30, 25, true)).toBeNull()
    expect(loadZone(30, 25, false)?.label).toContain('+5 kg')
  })

  it('retiennent la série la moins aidée en séance directe', () => {
    const live = (weights: string[]) =>
      summarizeLive({
        id: 'l', name: 'Tractions assistées', restSeconds: 90,
        sets: weights.map((weight) => ({ reps: '8', weight, done: true })),
      })
    expect(live(['30', '20', ''])).toMatchObject({ weight: '20' })
    expect(live(['30', '20'])?.notes).toContain("8 × 30 kg d'aide")
    expect(live(['5', '0'])?.weight).toBe('0')
    expect(live([''])?.weight).toBe('')
  })
})
