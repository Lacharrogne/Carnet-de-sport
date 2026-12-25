import { describe, expect, it } from 'vitest'

import type { PlannedWorkout } from '../types/plannedWorkout'
import type { Workout } from '../types/workout'
import { getChallenges } from '../services/challengeService'
import { getExerciseProgression, getTrackedExercises } from '../services/exerciseProgressionService'
import { getMissionXp } from '../services/missionService'
import { zoneForName } from '../services/muscleBalanceService'
import { getPeriodComparisons } from '../services/periodComparisonService'
import { filterWorkouts, matchesSearch, NO_FILTERS, readWorkoutFilters, writeWorkoutFilters } from './workoutFilter'

const make = (id: string, change: Partial<Workout> = {}): Workout => ({
  id, title: id, category: 'musculation', date: '2026-03-10', duration: 45, intensity: 'Moyenne', feeling: 'Bon',
  notes: '', improvementIdea: '', trend: 'stable', ...change,
})
const lift = (name: string, weight = '60', reps = '8') => ({ id: name, name, sets: '4', reps, weight, rest: '90', notes: '' })
const push = make('Haut du corps', { details: { strengthExercises: [lift('Développé couché'), lift('Tractions')] } })
const run = make('Footing', { category: 'course', date: '2026-03-12', duration: 30, notes: 'Bords de Seine' })

describe('recherche des séances', () => {
  it('ignore accents, majuscules, pluriels et ordre des mots', () => {
    for (const search of ['developpe', 'COUCHÉ dév', 'traction', 'tractions', 'musculation', 'mars 2026', '']) {
      expect(matchesSearch(push, search), search).toBe(true)
    }
    expect(matchesSearch(run, 'course a pied')).toBe(true)
    expect(matchesSearch(run, 'seine')).toBe(true)
  })

  it('ne trouve pas au milieu d’un mot, ni les séries et les charges', () => {
    expect(matchesSearch(run, 'pied nu')).toBe(false)
    expect(matchesSearch(push, 'corps bas')).toBe(false)
    expect(matchesSearch(push, 'ouch')).toBe(false)
    expect(matchesSearch(push, '4')).toBe(false)
    expect(matchesSearch(push, '!!')).toBe(false)
  })

  it('trie, avec la plus récente d’abord à égalité', () => {
    const list = [push, run, make('Dur', { intensity: 'Difficile', date: '2026-01-02' }), make('Record', { trend: 'record', date: '2026-02-01', duration: 90 })]
    const order = (sort: string) => filterWorkouts(list, readWorkoutFilters(new URLSearchParams({ tri: sort }))).map((item) => item.id)
    expect(order('recentes')).toEqual(['Footing', 'Haut du corps', 'Record', 'Dur'])
    expect(order('anciennes')).toEqual(['Dur', 'Record', 'Haut du corps', 'Footing'])
    expect(order('longues')).toEqual(['Record', 'Haut du corps', 'Dur', 'Footing'])
    expect(order('courtes')).toEqual(['Footing', 'Haut du corps', 'Dur', 'Record'])
    expect(order('intenses')).toEqual(['Dur', 'Footing', 'Haut du corps', 'Record'])
    expect(order('records')[0]).toBe('Record')
  })

  it('passe par l’adresse sans rien perdre et ignore une valeur inconnue', () => {
    const filters = { search: 'dos', category: 'musculation', sort: 'longues' } as const
    expect(readWorkoutFilters(writeWorkoutFilters(filters))).toEqual(filters)
    expect(writeWorkoutFilters(NO_FILTERS).toString()).toBe('')
    expect(readWorkoutFilters(new URLSearchParams('sport=curling&tri=toString'))).toEqual(NO_FILTERS)
  })
})

describe('exercices écrits autrement', () => {
  it('réunit « Développé couché » et « developpe couche »', () => {
    const list = [push, make('b', { date: '2026-03-01', details: { strengthExercises: [lift('developpe  couche', '55')] } })]
    expect(getTrackedExercises(list)[0]).toMatchObject({ sessions: 2 })
    expect(getExerciseProgression(list, 'DÉVELOPPÉ COUCHÉ').map((point) => point.maxWeight)).toEqual([55, 60])
  })

  it('range un nom libre dans la bonne zone', () => {
    const cases: [string, string | null][] = [
      ['Curl', 'Biceps'], ['Curl haltères', 'Biceps'], ['leg curl', 'Jambes'], ['Squats', 'Jambes'], ['Traction', 'Dos'],
      ['dev couche', null], ['developpe couché barre', 'Pectoraux'], ['Machine triceps', 'Triceps'], ['Jonglage', null], ['', null],
    ]
    for (const [name, zone] of cases) expect(zoneForName(name), name).toBe(zone)
  })
})

describe('chiffres dans le temps', () => {
  it('compare la semaine et le mois en cours au même jour', () => {
    const now = new Date(2026, 2, 10, 18) // mardi
    const list = [make('a', { date: '2026-03-10' }), make('b', { date: '2026-03-03' }), make('c', { date: '2026-03-06' }), make('d', { date: '2026-02-10' }), make('e', { date: '2026-02-11' })]
    const { week, month } = getPeriodComparisons(list, 70, now)
    expect([week.current.sessions, week.previous.sessions]).toEqual([1, 1])
    expect([month.current.sessions, month.previous.sessions]).toEqual([3, 1])
    // Dernier jour du mois : face au mois entier, même plus court.
    const end = getPeriodComparisons([make('f', { date: '2026-02-28' })], 70, new Date(2026, 2, 31))
    expect(end.month.previous.sessions).toBe(1)
  })

  it('garde un défi gagné et l’XP des missions passées', () => {
    const old = ['01', '02', '03'].map((day) => make(day, { date: `2020-06-${day}`, improvementIdea: 'Dormir', category: day === '03' ? 'course' : 'musculation' }))
    const planned: PlannedWorkout[] = []
    const won = getChallenges({ workouts: old, plannedWorkouts: planned, weeklyGoal: { targetMinutes: 120 } as never }).filter((item) => item.unlocked).map((item) => item.id)
    expect(won).toEqual(expect.arrayContaining(['weekly-three', 'weekly-goal', 'two-sports-week', 'three-days-streak']))
    expect(won).not.toContain('seven-days-streak')
    expect(getMissionXp(old, planned)).toBe(3 * (50 + 80 + 40) + 100)
  })
})
