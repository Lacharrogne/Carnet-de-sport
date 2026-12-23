/**
 * Séance d'intervalles chronométrée (HIIT, fractionné) : déroulé des étapes,
 * position à un instant donné, et séance prête à enregistrer.
 * Le temps vient d'horodatages, pas d'un compteur : un écran verrouillé ne
 * décale rien. Pur et testé, sauf la sauvegarde locale en fin de fichier.
 */
import { INTERVAL_ACTIVITY, SPORT_ACTIVITIES } from '../data/sportActivities'
import type { SportCategoryId, Workout, WorkoutFormValues } from '../types/workout'
import type { WorkoutTemplate } from '../types/workoutTemplate'
import { buildProgram, formatInterval, parseInterval, parseProgram, type Interval } from './programText'

export const TIMER_SPORTS = ['hiit', 'course', 'trail', 'velo', 'vtt'] as const satisfies readonly SportCategoryId[]
export type TimerSport = (typeof TIMER_SPORTS)[number]

const isTimerSport = (category: SportCategoryId): category is TimerSport =>
  (TIMER_SPORTS as readonly string[]).includes(category)

export type TimerConfig = {
  category: TimerSport
  title: string
  /** Exercices enchaînés à chaque tour (HIIT) ; vide : un seul effort par tour. */
  activities: string[]
  interval: Interval
}

export const INTERVAL_PRESETS: { label: string; interval: Interval }[] = [
  { label: 'Tabata 20/10', interval: { rounds: 8, work: 20, rest: 10 } },
  { label: '30/30', interval: { rounds: 10, work: 30, rest: 30 } },
  { label: '40/20', interval: { rounds: 8, work: 40, rest: 20 } },
  { label: '1 min / 1 min', interval: { rounds: 6, work: 60, rest: 60 } },
  { label: '3 min / 1 min 30', interval: { rounds: 5, work: 180, rest: 90 } },
]

/** Temps pour poser le téléphone et se placer. */
export const PREPARE_SECONDS = 10

export type TimerStep = {
  kind: 'prepare' | 'work' | 'rest'
  /** Début et fin en millisecondes depuis le départ. */
  start: number
  end: number
  /** Tour en cours, à partir de 1. */
  round: number
  /** Exercice fait, ou celui qui arrive pendant la préparation et le repos. */
  activity: string | null
}

export function buildSteps({ category, activities, interval }: TimerConfig): TimerStep[] {
  const names = category === 'hiit' && activities.length > 0 ? activities : [null]
  const steps: TimerStep[] = []
  let clock = 0
  const push = (kind: TimerStep['kind'], seconds: number, round: number, activity: string | null) => {
    if (seconds <= 0) return
    steps.push({ kind, start: clock, end: clock + seconds * 1000, round, activity })
    clock += seconds * 1000
  }

  push('prepare', PREPARE_SECONDS, 1, names[0])
  for (let round = 1; round <= interval.rounds; round += 1) {
    names.forEach((name, index) => {
      push('work', interval.work, round, name)
      const last = round === interval.rounds && index === names.length - 1
      // Pas de repos après le dernier effort : la séance est finie.
      if (!last) push('rest', interval.rest, round, names[(index + 1) % names.length])
    })
  }
  return steps
}

export type TimerSession = {
  /** Identifiant de la séance enregistrée : un nouvel essai ne crée pas de doublon. */
  workoutId?: string
  config: TimerConfig
  /** Temps écoulé avant la reprise en cours, en ms. */
  elapsedBefore: number
  /** Horodatage de la dernière reprise ; `null` en pause. */
  runningSince: number | null
  savedAt: number
}

export function startTimer(config: TimerConfig, now: number): TimerSession {
  return { config, elapsedBefore: 0, runningSince: now, savedAt: now }
}

export function elapsedMs(session: TimerSession, now: number): number {
  return session.elapsedBefore + (session.runningSince === null ? 0 : Math.max(0, now - session.runningSince))
}

export function toggleTimer(session: TimerSession, now: number): TimerSession {
  return session.runningSince === null
    ? { ...session, runningSince: now, savedAt: now }
    : { ...session, elapsedBefore: elapsedMs(session, now), runningSince: null, savedAt: now }
}

/** Étape en cours, ou `null` quand tout est fini. */
export function stepIndexAt(steps: readonly TimerStep[], elapsed: number): number | null {
  const index = steps.findIndex((step) => elapsed < step.end)
  return index >= 0 ? index : null
}

function moveTo(session: TimerSession, elapsed: number, now: number): TimerSession {
  return { ...session, elapsedBefore: elapsed, runningSince: session.runningSince === null ? null : now, savedAt: now }
}

export function skipForward(session: TimerSession, steps: readonly TimerStep[], now: number): TimerSession {
  const index = stepIndexAt(steps, elapsedMs(session, now))
  return index === null ? session : moveTo(session, steps[index].end, now)
}

/** Revient au début de l'étape, ou à la précédente si elle vient de commencer. */
export function skipBack(session: TimerSession, steps: readonly TimerStep[], now: number): TimerSession {
  const elapsed = elapsedMs(session, now)
  const index = stepIndexAt(steps, elapsed)
  if (index === null) return session
  const target = elapsed - steps[index].start < 2000 ? Math.max(0, index - 1) : index
  return moveTo(session, steps[target].start, now)
}

/** Tours dont tous les efforts sont terminés. */
export function completedRounds(steps: readonly TimerStep[], elapsed: number): number {
  const finalWork = new Map<number, number>()
  for (const step of steps) if (step.kind === 'work') finalWork.set(step.round, step.end)
  return [...finalWork.values()].filter((end) => elapsed >= end).length
}

export function defaultTitle(category: TimerSport): string {
  return {
    hiit: 'HIIT',
    course: 'Fractionné course',
    trail: 'Fractionné trail',
    velo: 'Fractionné vélo',
    vtt: 'Fractionné VTT',
  }[category]
}

/** Séance à relire dans le formulaire : seuls les tours terminés comptent. */
export function timerToWorkout(session: TimerSession, now: number, dateKey: string): WorkoutFormValues {
  const { config } = session
  const steps = buildSteps(config)
  const total = steps[steps.length - 1].end
  const elapsed = Math.min(total, elapsedMs(session, now))
  const rounds = completedRounds(steps, elapsed)
  const effective = Math.max(0, elapsed - PREPARE_SECONDS * 1000)

  return {
    title: config.title.trim() || defaultTitle(config.category),
    category: config.category,
    date: dateKey,
    duration: Math.max(1, Math.round(effective / 60_000)),
    intensity: 'Difficile',
    feeling: 'Bon',
    notes: '',
    improvementIdea: '',
    trend: 'stable',
    details: {
      exercises: buildProgram({
        activities: config.category === 'hiit' ? config.activities : [INTERVAL_ACTIVITY],
        facts: { Format: formatInterval({ ...config.interval, rounds: Math.max(1, rounds) }) },
        notes: '',
      }),
    },
  }
}

export type TimerChoice = { key: string; config: TimerConfig }

/** Formats déjà faits (le plus récent d'abord), puis ceux des modèles, sans doublon. */
export function buildTimerChoices(
  workouts: readonly Workout[],
  templates: readonly WorkoutTemplate[],
  limit = 4,
): TimerChoice[] {
  const past = [...workouts]
    .sort((a, b) => b.date.localeCompare(a.date))
    .map(({ title, category, details }) => ({ title, category, details }))
  const saved = templates.map(({ name, category, payload }) => ({ title: name, category, details: payload.details }))

  const choices = new Map<string, TimerChoice>()
  for (const { title, category, details } of [...past, ...saved]) {
    if (!isTimerSport(category)) continue
    const program = parseProgram(details?.exercises, SPORT_ACTIVITIES[category]?.names ?? [])
    const interval = parseInterval(program.facts.Format)
    if (!interval) continue
    const key = `${title.trim().toLowerCase()}|${category}|${formatInterval(interval)}`
    if (choices.has(key)) continue
    choices.set(key, { key, config: { category, title, activities: category === 'hiit' ? program.activities : [], interval } })
  }
  return [...choices.values()].slice(0, limit)
}

// ---------------------------------------------------------------------------
// Sauvegarde locale : le minuteur survit à un rechargement (12 h).
// ---------------------------------------------------------------------------

const STORAGE_KEY = 'sport-interval-timer'
/** Un minuteur fini et pas encore enregistré reste proposé une semaine. */
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000

export function loadTimer(now: number = Date.now()): TimerSession | null {
  try {
    const session = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as TimerSession | null
    if (!session?.config?.interval || now - session.savedAt > MAX_AGE_MS) return null
    return session
  } catch {
    return null
  }
}

export function saveTimer(session: TimerSession | null) {
  try {
    if (session) localStorage.setItem(STORAGE_KEY, JSON.stringify(session))
    else localStorage.removeItem(STORAGE_KEY)
  } catch {
    /* stockage indisponible : le minuteur reste en mémoire */
  }
}
