import { describe, expect, it } from 'vitest'

import { EXERCISE_GROUPS, EXERCISE_NAMES, MACHINE_NAMES } from '../data/exerciseLibrary'
import type { StrengthExercise, Workout } from '../types/workout'
import {
  createExerciseFromHistory,
  getUsualExercises,
  hasExactMatch,
  isExerciseSelected,
  normalizeExerciseName,
  searchExercises,
  toggleExerciseInList,
} from './exercisePicker'

const exo = (name: string, values: Partial<StrengthExercise> = {}): StrengthExercise => ({
  id: `id-${name}`,
  name,
  sets: '',
  reps: '',
  weight: '',
  rest: '',
  notes: '',
  ...values,
})

const workout = (date: string, exercises: StrengthExercise[]) =>
  ({
    id: `w-${date}`,
    title: 'Séance',
    category: 'musculation',
    date,
    duration: 60,
    intensity: 'Moyenne',
    feeling: 'Bon',
    notes: '',
    improvementIdea: '',
    trend: 'first',
    details: { strengthExercises: exercises },
  }) as unknown as Workout

let counter = 0
const nextId = () => `new-${++counter}`

describe('normalizeExerciseName', () => {
  it('ignore accents, casse et espaces', () => {
    expect(normalizeExerciseName('  Écarté   à la Poulie ')).toBe('ecarte a la poulie')
  })
})

describe('searchExercises', () => {
  it('trouve un exercice à partir de débuts de mots, sans accents', () => {
    const names = searchExercises('dev inc', EXERCISE_GROUPS).map((c) => c.name)
    expect(names).toEqual([
      'Développé incliné',
      'Développé incliné haltères',
      'Développé incliné machine',
      'Développé incliné à la Smith',
    ])
  })

  it('trouve les machines même quand leur nom ne le dit pas', () => {
    const names = searchExercises('machine pecto', EXERCISE_GROUPS).map((c) => c.name)
    expect(names).toContain('Pec deck')
    expect(names).not.toContain('Pompes')
  })

  it('ne liste que des machines de la bibliothèque, sans doublon de nom', () => {
    for (const name of MACHINE_NAMES) expect(EXERCISE_NAMES).toContain(name)
    expect(new Set(EXERCISE_NAMES.map(normalizeExerciseName)).size).toBe(EXERCISE_NAMES.length)
  })

  it('cherche aussi par groupe musculaire', () => {
    const results = searchExercises('pectoraux', EXERCISE_GROUPS)
    const chest = EXERCISE_GROUPS.find((group) => group.zone === 'Pectoraux')
    expect(results.length).toBe(chest?.exercises.length)
    expect(results.every((c) => c.zone === 'Pectoraux')).toBe(true)
  })

  it('ne renvoie rien pour une recherche vide', () => {
    expect(searchExercises('   ', EXERCISE_GROUPS)).toEqual([])
  })

  it('repère une correspondance exacte', () => {
    const results = searchExercises('pompes', EXERCISE_GROUPS)
    expect(hasExactMatch('Pompes', results)).toBe(true)
    expect(hasExactMatch('Pom', results)).toBe(false)
  })
})

describe('getUsualExercises', () => {
  const history = [
    workout('2026-12-01', [exo('développé couché'), exo('Squat')]),
    workout('2026-12-05', [exo('Développé couché'), exo('Développé couché')]),
    workout('2026-12-10', [exo('Squat'), exo('Gainage du chat')]),
    workout('2026-12-12', [exo('Squat')]),
  ]

  it('classe par fréquence (une fois par séance), puis par récence', () => {
    const usual = getUsualExercises(history, EXERCISE_GROUPS)
    expect(usual.map((c) => c.name)).toEqual([
      'Squat',
      'Développé couché',
      'Gainage du chat',
    ])
  })

  it("garde l'orthographe de la bibliothèque et range le reste en perso", () => {
    const usual = getUsualExercises(history, EXERCISE_GROUPS)
    expect(usual[1]).toEqual({ name: 'Développé couché', zone: 'Pectoraux' })
    expect(usual[2].zone).toBe('Perso')
  })

  it('respecte la limite', () => {
    expect(getUsualExercises(history, EXERCISE_GROUPS, 1)).toHaveLength(1)
  })
})

describe('createExerciseFromHistory', () => {
  it('reprend la dernière fois, sans la note', () => {
    const history = [
      workout('2026-12-01', [exo('Pompes', { sets: '3', reps: '10', notes: 'dur' })]),
      workout('2026-12-08', [exo('pompes', { sets: '4', reps: '12', rest: '1 min', notes: 'ok' })]),
      workout('2026-12-09', [exo('Pompes')]),
    ]
    expect(createExerciseFromHistory('Pompes', history, 'x')).toEqual({
      id: 'x',
      name: 'Pompes',
      sets: '4',
      reps: '12',
      weight: '',
      rest: '1 min',
      notes: '',
    })
  })

  it('part de zéro sans historique', () => {
    expect(createExerciseFromHistory('Dips', [], 'y')).toEqual(exo('Dips', { id: 'y' }))
  })
})

describe('toggleExerciseInList', () => {
  it('ajoute puis retire un exercice', () => {
    const added = toggleExerciseInList([], 'Dips', [], nextId)
    expect(added).toHaveLength(1)
    expect(isExerciseSelected(added, 'dips')).toBe(true)

    const removed = toggleExerciseInList(added, 'DIPS', [], nextId)
    expect(removed).toEqual([])
  })

  it('ignore un nom vide', () => {
    const list = [exo('Squat')]
    expect(toggleExerciseInList(list, '  ', [], nextId)).toBe(list)
  })
})
