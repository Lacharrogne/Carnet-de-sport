import { describe, expect, it } from 'vitest'
import { EXERCISE_LOADS } from '../data/exerciseLoads'
import { EXERCISE_NAMES, MACHINE_NAMES } from '../data/exerciseLibrary'
import { draftDiffers, type WorkoutDraft } from '../components/workout-form/workoutFormHelpers'
import type { WorkoutFormValues } from '../types/workout'
import { loadRange } from './loadRange'

describe('plage du curseur de charge', () => {
  const named = Object.values(EXERCISE_LOADS).flatMap((group) => Object.keys(group))

  it('couvre toutes les machines, sans nom inconnu ni doublon', () => {
    for (const name of named) expect(EXERCISE_NAMES).toContain(name)
    expect(new Set(named).size).toBe(named.length)
    // La chaise romaine se fait au poids du corps, avec un petit lest.
    expect(MACHINE_NAMES.filter((name) => !named.includes(name))).toEqual(['Relevé de genoux chaise romaine'])
  })

  it('va assez haut dès la première fois, au demi-kilo près', () => {
    expect(loadRange('Dips à la machine', 0)).toMatchObject({ max: 200, step: 0.5 })
    expect(loadRange('presse a cuisses', 0)).toMatchObject({ max: 500, step: 0.5 })
    expect(loadRange('Élévations latérales', 0).max).toBe(40)
    expect(loadRange('Ma machine perso', 0)).toMatchObject({ max: 155, step: 0.5 })
  })

  it('s’agrandit quand la charge connue approche du bout', () => {
    expect(loadRange('Curl machine', 73).max).toBe(95)
    expect(loadRange('Curl machine', 90).max).toBe(110)
    expect(loadRange('Presse à cuisses', 600).max).toBe(720)
  })

  it('choisit un cran qui tombe juste sur la charge connue', () => {
    expect(loadRange('Squat', 72.5).step).toBe(0.5)
    expect(loadRange('Squat', 73).step).toBe(0.5)
    expect(loadRange('Tirage vertical', 61.25).step).toBe(0.25)
  })
})

describe('remplacer la saisie par un modèle', () => {
  const values = {
    title: 'PUSH', category: 'musculation', date: '2026-12-22', duration: 60, intensity: 'Moyenne', feeling: 'Bon',
    notes: '', improvementIdea: '', trend: 'first',
    details: { strengthExercises: [{ id: 'a', name: 'Dips', sets: '3', reps: '8', weight: '10', rest: '', notes: '' }] },
  } as WorkoutFormValues
  const draft = { ...values, duration: '60' } as unknown as WorkoutDraft

  it('ne demande confirmation que si la personne a changé quelque chose', () => {
    expect(draftDiffers(null, values)).toBe(false)
    expect(draftDiffers(draft, values)).toBe(false)
    expect(draftDiffers({ ...draft, notes: 'Bien' }, values)).toBe(true)
    expect(draftDiffers({ ...draft, details: { strengthExercises: [] } }, values)).toBe(true)
    expect(draftDiffers(draft)).toBe(true)
  })
})
