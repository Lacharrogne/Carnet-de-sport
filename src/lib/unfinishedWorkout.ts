/**
 * Séance commencée mais pas enregistrée, retrouvée sur ce téléphone : séance en
 * direct, minuteur ou formulaire quitté avant la fin. Pur et testé, sauf la
 * lecture locale en fin de fichier.
 */
import { draftHasContent, loadWorkoutDraft, type WorkoutDraft } from '../components/workout-form/workoutFormHelpers'
import { todayKey } from './clock'
import { buildSteps, completedRounds, elapsedMs, loadTimer, type TimerSession } from './intervalTimer'
import { countDoneSets, loadLiveSession, type LiveSession } from './liveSession'

export type UnfinishedWorkout = {
  kind: 'live' | 'timer' | 'draft'
  /** Brouillon : identifiant de la future séance. */
  id?: string
  title: string
  /** Jour de la séance (AAAA-MM-JJ). */
  date: string
  /** Ce qui a déjà été fait : « 12 séries », « 4 exercices »… */
  detail: string
}

const count = (total: number, word: string) => `${total} ${word}${total > 1 ? 's' : ''}`

export function findUnfinished(
  live: LiveSession | null,
  timer: TimerSession | null,
  draft: WorkoutDraft | null,
  now: number,
): UnfinishedWorkout[] {
  const found: UnfinishedWorkout[] = []

  const sets = live ? countDoneSets(live) : 0
  if (live && sets > 0) {
    found.push({ kind: 'live', title: live.title, date: todayKey(live.startedAt), detail: count(sets, 'série') })
  }

  const rounds = timer ? completedRounds(buildSteps(timer.config), elapsedMs(timer, now)) : 0
  if (timer && rounds > 0) {
    found.push({
      kind: 'timer',
      title: timer.config.title.trim() || 'Minuteur',
      date: todayKey(timer.savedAt),
      detail: count(rounds, 'tour'),
    })
  }

  if (draft && draftHasContent(draft)) {
    const exercises = (draft.details?.strengthExercises ?? []).filter((exercise) => exercise.name.trim()).length
    found.push({
      kind: 'draft',
      id: draft.id,
      title: draft.title.trim() || 'Séance sans nom',
      date: draft.date,
      detail: exercises > 0 ? count(exercises, 'exercice') : '',
    })
  }

  return found
}

export function readUnfinished(now: number = Date.now()): UnfinishedWorkout[] {
  return findUnfinished(loadLiveSession(now), loadTimer(now), loadWorkoutDraft(), now)
}
