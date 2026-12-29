import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  clearDraftIf,
  loadOpenDraft,
  loadWorkoutDraft,
  saveWorkoutDraft,
  type WorkoutDraft,
} from '../components/workout-form/workoutFormHelpers'
import { startTimer } from './intervalTimer'
import { buildWorkoutValues, createExercise, sessionEnd, type LiveSession } from './liveSession'
import { findUnfinished } from './unfinishedWorkout'

const MIN = 60_000
const start = new Date(2026, 11, 22, 18, 0).getTime()
const live = (done: boolean, extra: Partial<LiveSession> = {}): LiveSession => {
  const exercise = createExercise('Développé épaules', 2, '10', '20')
  exercise.sets[0].done = done
  return { title: 'Épaules bras', startedAt: start, exercises: [exercise], ...extra }
}
const draft: WorkoutDraft = {
  title: 'Épaules bras',
  category: 'musculation',
  date: '2026-12-22',
  duration: '62',
  intensity: 'Moyenne',
  feeling: 'Bon',
  trend: 'stable',
  notes: '',
  improvementIdea: '',
  details: { strengthExercises: [{ id: 'a', name: 'Curl', sets: '3', reps: '10', weight: '12', rest: '', notes: '' }] },
  origin: 'Épaules bras|musculation|{}',
}

describe('findUnfinished', () => {
  it('retrouve une séance en direct dès qu’une série est cochée', () => {
    expect(findUnfinished(live(false), null, null, start)).toEqual([])
    expect(findUnfinished(live(true), null, null, start)).toEqual([
      { kind: 'live', title: 'Épaules bras', date: '2026-12-22', detail: '1 série' },
    ])
  })

  it('retrouve le formulaire d’une séance terminée mais jamais enregistrée', () => {
    expect(findUnfinished(null, null, draft, start)).toEqual([
      { kind: 'draft', title: 'Épaules bras', date: '2026-12-22', detail: '1 exercice' },
    ])
    expect(findUnfinished(null, null, { ...draft, title: '', duration: '', details: {} }, start)).toEqual([])
  })

  it('retrouve un minuteur seulement après un tour complet', () => {
    const timer = startTimer(
      { category: 'hiit', title: '', activities: [], interval: { rounds: 4, work: 20, rest: 10 } },
      start,
    )
    expect(findUnfinished(null, timer, null, start + 5_000)).toEqual([])
    expect(findUnfinished(null, timer, null, start + 10 * MIN)[0]).toMatchObject({ kind: 'timer', detail: '4 tours' })
  })
})

describe('sessionEnd', () => {
  it('garde l’heure réelle quand on termine juste après la dernière série', () => {
    const session = live(true, { lastDoneAt: start + 50 * MIN })
    expect(sessionEnd(session, start + 55 * MIN)).toBe(start + 55 * MIN)
  })

  it('s’arrête à la dernière série quand « Terminer » a été oublié', () => {
    const session = live(true, { lastDoneAt: start + 50 * MIN })
    expect(buildWorkoutValues(session, start + 20 * 60 * MIN, '2026-12-22').duration).toBe(50)
  })

  it('compte une heure pour une ancienne séance sans heure de dernière série', () => {
    expect(buildWorkoutValues(live(true), start + 30 * 60 * MIN, '2026-12-22').duration).toBe(60)
  })
})

describe('brouillon et séance enregistrée', () => {
  beforeEach(() => {
    const kept = new Map<string, string>()
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => kept.get(key) ?? null,
      setItem: (key: string, value: string) => void kept.set(key, value),
      removeItem: (key: string) => void kept.delete(key),
    })
  })
  afterEach(() => vi.unstubAllGlobals())

  it('n’est plus à enregistrer quand sa séance est dans la liste', () => {
    saveWorkoutDraft({ ...draft, id: 'a' })
    expect(loadOpenDraft([{ id: 'b' }])?.id).toBe('a')
    expect(loadOpenDraft([{ id: 'a' }])).toBeNull()
    // Seulement caché : c'est la confirmation du compte qui l'efface.
    expect(loadWorkoutDraft()?.id).toBe('a')
  })

  it('s’efface par son identifiant, jamais sans', () => {
    saveWorkoutDraft({ ...draft, id: 'a' })
    clearDraftIf((id) => id === 'b')
    expect(loadWorkoutDraft()).not.toBeNull()
    clearDraftIf((id) => id === 'a')
    expect(loadWorkoutDraft()).toBeNull()

    saveWorkoutDraft(draft)
    clearDraftIf(() => true)
    expect(loadWorkoutDraft()).not.toBeNull()
  })
})
