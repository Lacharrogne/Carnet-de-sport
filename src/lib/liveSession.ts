import { isAssisted } from './assistance'
import { createExerciseFromHistory, normalizeExerciseName } from './exercisePicker'
import type { StrengthExercise, Workout, WorkoutFormValues } from '../types/workout'
import type { WorkoutTemplate } from '../types/workoutTemplate'

/**
 * Séance de musculation « en direct » : on coche chaque série, le minuteur de
 * repos part tout seul, et la fin de séance produit une séance ordinaire
 * (format `StrengthExercise`, texte), enregistrée dès « Terminer ». La copie
 * locale ne s'efface qu'une fois la séance en base. Aucun nouveau champ en base.
 */

export type LiveSet = { reps: string; weight: string; done: boolean }

export type LiveExercise = {
  id: string
  name: string
  /** Repos entre deux séries, en secondes. */
  restSeconds: number
  sets: LiveSet[]
}

export type LiveSession = {
  title: string
  startedAt: number
  exercises: LiveExercise[]
  /** Fin du repos en cours (horodatage), ou null. */
  restEndsAt?: number | null
  /** Dernière série cochée (horodatage), pour une séance terminée plus tard. */
  lastDoneAt?: number
  /** Identifiant choisi au premier « Terminer » : un nouvel essai ne crée pas de doublon. */
  workoutId?: string
  /** Séance du planning commencée ici : elle en sort une fois enregistrée. */
  plannedId?: string
}

export const DEFAULT_REST_SECONDS = 90
const MAX_SETS = 12
const MAX_AGE_MS = 12 * 60 * 60 * 1000

export function createId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`
}

function firstNumber(value: string | undefined): number | null {
  const match = String(value ?? '').replace(',', '.').match(/\d+(\.\d+)?/)
  return match ? Number(match[0]) : null
}

/** « 90 », « 90 s », « 1 min 30 », « 2 min », « 1'30 » → secondes. */
export function parseRestSeconds(value: string | undefined): number {
  const text = String(value ?? '').toLowerCase().trim()
  if (!text) return DEFAULT_REST_SECONDS

  const minutes = text.match(/(\d+)\s*(min|m\b|'|’)/)
  if (minutes) {
    const rest = text.slice((minutes.index ?? 0) + minutes[0].length).match(/\d+/)
    const total = Number(minutes[1]) * 60 + (rest ? Number(rest[0]) : 0)
    return clampRest(total)
  }

  const seconds = firstNumber(text)
  return seconds ? clampRest(seconds) : DEFAULT_REST_SECONDS
}

function clampRest(seconds: number) {
  return Math.min(600, Math.max(15, Math.round(seconds)))
}

export function createExercise(name = '', setsCount = 3, reps = '', weight = '', restSeconds = DEFAULT_REST_SECONDS): LiveExercise {
  const count = Math.min(MAX_SETS, Math.max(1, setsCount))
  return {
    id: createId(),
    name,
    restSeconds,
    sets: Array.from({ length: count }, () => ({ reps, weight, done: false })),
  }
}

/** Prépare une séance en direct à partir d'exercices déjà notés (séance passée, modèle). */
export function sessionFromStrengthExercises(
  title: string,
  exercises: StrengthExercise[],
  now: number = Date.now(),
): LiveSession {
  return {
    title,
    startedAt: now,
    exercises: exercises
      .filter((exercise) => exercise.name.trim())
      .map(liveFromStrength),
  }
}

function liveFromStrength(exercise: StrengthExercise): LiveExercise {
  return createExercise(
    exercise.name.trim(),
    firstNumber(exercise.sets) ?? 3,
    firstNumber(exercise.reps)?.toString() ?? '',
    firstNumber(exercise.weight)?.toString().replace('.', ',') ?? '',
    parseRestSeconds(exercise.rest),
  )
}

/** Exercice ajouté en pleine séance, réglé comme la dernière fois. */
export const liveExerciseFromHistory = (name: string, workouts: Workout[]) =>
  liveFromStrength(createExerciseFromHistory(name, workouts, ''))

/**
 * Machine prise : un autre exercice prend la place, pour les séries qui
 * restent. Les séries déjà cochées gardent leur exercice, juste avant.
 */
export function replaceExercise(
  exercises: LiveExercise[],
  id: string,
  name: string,
  workouts: Workout[],
): LiveExercise[] {
  return exercises.flatMap((exercise) => {
    if (exercise.id !== id) return [exercise]
    const done = exercise.sets.filter((set) => set.done)
    const known = createExerciseFromHistory(name, workouts, '')
    const next = createExercise(
      known.name,
      exercise.sets.length - done.length,
      firstNumber(known.reps)?.toString() ?? '',
      firstNumber(known.weight)?.toString().replace('.', ',') ?? '',
      known.rest.trim() ? parseRestSeconds(known.rest) : exercise.restSeconds,
    )
    return done.length > 0 ? [{ ...exercise, sets: done }, next] : [next]
  })
}

/** Ce qui a été fait la dernière fois sur cet exercice (séances passées, plus récente d'abord). */
export function findLastPerformance(
  workouts: Workout[],
  exerciseName: string,
): { date: string; exercise: StrengthExercise } | null {
  const target = normalizeExerciseName(exerciseName)
  if (!target) return null

  const sorted = [...workouts].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
  for (const workout of sorted) {
    const exercise = workout.details?.strengthExercises?.find(
      // Un exercice ajouté sans rien noter n'apprend rien : on remonte plus loin.
      (item) => normalizeExerciseName(item.name) === target && Boolean(item.sets || item.reps || item.weight),
    )
    if (exercise) return { date: workout.date, exercise }
  }
  return null
}

function formatNumber(value: number) {
  return Number.isInteger(value) ? String(value) : String(Math.round(value * 100) / 100).replace('.', ',')
}

/**
 * Résumé d'un exercice : séries faites, répétitions moyennes, charge maximale
 * (celle qui compte pour les records), et le détail série par série en note.
 */
export function summarizeExercise(exercise: LiveExercise): StrengthExercise | null {
  const done = exercise.sets.filter((set) => set.done)
  if (!exercise.name.trim() || done.length === 0) return null

  const reps = done.map((set) => firstNumber(set.reps) ?? 0)
  const weights = done.map((set) => firstNumber(set.weight) ?? 0)
  const averageReps = Math.round(reps.reduce((total, value) => total + value, 0) / done.length)
  const assisted = isAssisted(exercise.name)
  // Sur une machine à assistance, la meilleure série est la moins aidée.
  const noted = done.map((set) => firstNumber(set.weight)).filter((value) => value !== null && value !== undefined)
  const weight = assisted
    ? noted.length > 0 ? formatNumber(Math.min(...noted)) : ''
    : Math.max(...weights) ? formatNumber(Math.max(...weights)) : ''

  const detail = done
    .map((_set, index) => {
      const r = reps[index] ? formatNumber(reps[index]) : '?'
      return weights[index] ? `${r} × ${formatNumber(weights[index])} kg${assisted ? " d'aide" : ''}` : `${r} reps`
    })
    .join(' · ')

  return {
    id: exercise.id,
    name: exercise.name.trim(),
    sets: String(done.length),
    reps: averageReps ? String(averageReps) : '',
    weight,
    rest: `${exercise.restSeconds} s`,
    notes: done.length > 1 ? `Détail : ${detail}` : '',
  }
}

/**
 * Modifie une série et reporte le changement sur les séries suivantes pas
 * encore faites qui avaient la même valeur : monter la charge une fois suffit
 * pour toute la suite, sans toucher à une série réglée autrement.
 */
export function cascadeSetChange(sets: LiveSet[], index: number, patch: Partial<Pick<LiveSet, 'reps' | 'weight'>>): LiveSet[] {
  const before = sets[index]
  if (!before) return sets
  return sets.map((set, i) => {
    if (i === index) return { ...set, ...patch }
    if (i < index || set.done) return set
    const next = { ...set }
    if (patch.reps !== undefined && set.reps === before.reps) next.reps = patch.reps
    if (patch.weight !== undefined && set.weight === before.weight) next.weight = patch.weight
    return next
  })
}

export function countDoneSets(session: LiveSession) {
  return session.exercises.reduce(
    (total, exercise) => total + exercise.sets.filter((set) => set.done).length,
    0,
  )
}

const IDLE_MS = 45 * 60_000
const FALLBACK_MS = 60 * 60_000

/**
 * Heure de fin à retenir. Si « Terminer » a été oublié, la séance s'arrête à la
 * dernière série cochée, pas à l'heure où l'on rouvre l'appli.
 */
export function sessionEnd(session: LiveSession, now: number): number {
  if (session.lastDoneAt) return now - session.lastDoneAt > IDLE_MS ? session.lastDoneAt : now
  return now - session.startedAt > MAX_AGE_MS ? session.startedAt + FALLBACK_MS : now
}

/** Séance prête à enregistrer. */
export function buildWorkoutValues(
  session: LiveSession,
  now: number,
  todayKey: string,
): WorkoutFormValues {
  const strengthExercises = session.exercises
    // Des séries cochées comptent même si le nom a été oublié.
    .map((exercise, index) =>
      summarizeExercise(exercise.name.trim() ? exercise : { ...exercise, name: `Exercice ${index + 1}` }),
    )
    .filter((exercise): exercise is StrengthExercise => exercise !== null)
  const minutes = Math.max(1, Math.round((sessionEnd(session, now) - session.startedAt) / 60_000))

  return {
    title: session.title.trim() || 'Séance de musculation',
    category: 'musculation',
    date: todayKey,
    duration: Math.min(minutes, 600),
    intensity: 'Moyenne',
    feeling: 'Bon',
    notes: '',
    improvementIdea: '',
    trend: 'stable',
    details: { strengthExercises },
  }
}

/** Sauvegarde locale : 12 h pour une séance vide, sans limite dès qu'une série est cochée. */
const STORAGE_KEY = 'sport-live-session'

export function loadLiveSession(now: number = Date.now()): LiveSession | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const session = JSON.parse(raw) as LiveSession
    const isExpired = (candidate: LiveSession) =>
      now - candidate.startedAt > MAX_AGE_MS && countDoneSets(candidate) === 0
    if (!session || !Array.isArray(session.exercises) || isExpired(session)) {
      localStorage.removeItem(STORAGE_KEY)
      return null
    }
    return session
  } catch {
    return null
  }
}

export function saveLiveSession(session: LiveSession | null) {
  try {
    if (session) localStorage.setItem(STORAGE_KEY, JSON.stringify(session))
    else localStorage.removeItem(STORAGE_KEY)
  } catch {
    /* stockage indisponible : la séance reste en mémoire */
  }
}

/** Une séance de départ proposée : la dernière fois qu'on l'a faite, ou un modèle. */
export type RestartChoice = {
  key: string
  title: string
  exercises: StrengthExercise[]
  /** Modèle d'origine : ses charges se règlent avant de démarrer. */
  templateId?: string
  /** Date de la dernière séance de ce nom ; absente pour un modèle jamais fait. */
  lastDate?: string
}

const hasNamedExercise = (exercises: StrengthExercise[] | undefined) =>
  (exercises ?? []).some((exercise) => exercise.name.trim())

/**
 * Liste unique des séances de départ, sans doublon par nom : si on a déjà fait
 * « Legs », on repart de la dernière séance (vraies charges) plutôt que du
 * modèle du même nom. Les séances faites d'abord (plus récentes en tête), puis
 * les modèles encore jamais faits.
 */
export function buildRestartChoices(
  workouts: Workout[],
  templates: WorkoutTemplate[],
  limit = 8,
): RestartChoice[] {
  const seen = new Set<string>()
  const choices: RestartChoice[] = []

  const past = [...workouts]
    .filter((workout) => hasNamedExercise(workout.details?.strengthExercises))
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))

  for (const workout of past) {
    const key = normalizeExerciseName(workout.title)
    if (!key || seen.has(key)) continue
    seen.add(key)
    choices.push({
      key: `w-${workout.id}`,
      title: workout.title.trim(),
      exercises: workout.details?.strengthExercises ?? [],
      lastDate: workout.date,
    })
  }

  for (const template of templates) {
    const exercises = template.payload.details?.strengthExercises
    const key = normalizeExerciseName(template.name)
    if (!key || seen.has(key) || !hasNamedExercise(exercises)) continue
    seen.add(key)
    choices.push({
      key: `t-${template.id}`,
      title: template.name.trim(),
      exercises: exercises ?? [],
      templateId: template.id,
    })
  }

  return choices.slice(0, limit)
}
