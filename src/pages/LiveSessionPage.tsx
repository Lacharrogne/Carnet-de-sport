import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { useDialogs } from '../context/dialogContext'
import {
  buildWorkoutValues,
  countDoneSets,
  createExercise,
  findLastPerformance,
  loadLiveSession,
  saveLiveSession,
  sessionFromStrengthExercises,
  type LiveExercise,
  type LiveSession,
} from '../lib/liveSession'
import type { Workout } from '../types/workout'
import type { WorkoutTemplate } from '../types/workoutTemplate'

type LiveSessionPageProps = {
  workouts: Workout[]
  templates: WorkoutTemplate[]
}

const REST_CHOICES = [45, 60, 90, 120, 180, 240]

function todayKey() {
  const now = new Date()
  const pad = (value: number) => String(value).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

function formatClock(totalSeconds: number) {
  const seconds = Math.max(0, Math.round(totalSeconds))
  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const rest = String(seconds % 60).padStart(2, '0')
  return hours > 0 ? `${hours}:${String(minutes).padStart(2, '0')}:${rest}` : `${minutes}:${rest}`
}

function formatShortDate(date: string) {
  return new Date(`${date}T00:00:00`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })
}

/** Petit signal de fin de repos : vibration + bip, sans jamais planter. */
function signalRestEnd() {
  try {
    navigator.vibrate?.([200, 100, 200])
  } catch {
    /* vibration indisponible */
  }
  try {
    const AudioContextClass =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioContextClass) return
    const context = new AudioContextClass()
    const oscillator = context.createOscillator()
    const gain = context.createGain()
    oscillator.frequency.value = 880
    gain.gain.setValueAtTime(0.2, context.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.6)
    oscillator.connect(gain).connect(context.destination)
    oscillator.start()
    oscillator.stop(context.currentTime + 0.6)
    oscillator.onended = () => void context.close()
  } catch {
    /* son indisponible */
  }
}

export default function LiveSessionPage({ workouts, templates }: LiveSessionPageProps) {
  const navigate = useNavigate()
  const { confirm } = useDialogs()
  const [session, setSession] = useState<LiveSession | null>(() => loadLiveSession())
  const [now, setNow] = useState(() => Date.now())
  const [freeTitle, setFreeTitle] = useState('')

  useEffect(() => {
    document.title = 'Séance en direct — Carnet de sport'
  }, [])

  // Sauvegarde continue : la séance survit à un rechargement ou à un appel.
  useEffect(() => {
    saveLiveSession(session)
  }, [session])

  // Horloge + fin du repos.
  const restEndsAt = session?.restEndsAt ?? null
  const isActive = session !== null
  const restEndsAtRef = useRef<number | null>(restEndsAt)
  useEffect(() => {
    restEndsAtRef.current = restEndsAt
  }, [restEndsAt])
  useEffect(() => {
    if (!isActive) return
    const timer = window.setInterval(() => {
      const current = Date.now()
      setNow(current)
      const endsAt = restEndsAtRef.current
      if (endsAt && current >= endsAt) {
        restEndsAtRef.current = null
        signalRestEnd()
        setSession((previous) => (previous ? { ...previous, restEndsAt: null } : previous))
      }
    }, 500)
    return () => window.clearInterval(timer)
  }, [isActive])

  // Garde l'écran allumé pendant la séance (si le navigateur le permet).
  const wakeLock = useRef<{ release: () => Promise<void> } | null>(null)
  useEffect(() => {
    if (!isActive) return
    const nav = navigator as Navigator & {
      wakeLock?: { request: (type: 'screen') => Promise<{ release: () => Promise<void> }> }
    }
    nav.wakeLock
      ?.request('screen')
      .then((lock) => {
        wakeLock.current = lock
      })
      .catch(() => undefined)
    return () => {
      void wakeLock.current?.release().catch(() => undefined)
      wakeLock.current = null
    }
  }, [isActive])

  const pastSessions = useMemo(() => {
    const seen = new Set<string>()
    return [...workouts]
      .filter((workout) => (workout.details?.strengthExercises ?? []).some((exercise) => exercise.name.trim()))
      .sort((a, b) => (a.date < b.date ? 1 : -1))
      .filter((workout) => {
        const key = workout.title.trim().toLowerCase()
        if (seen.has(key)) return false
        seen.add(key)
        return true
      })
      .slice(0, 5)
  }, [workouts])

  const strengthTemplates = templates.filter((template) =>
    (template.payload.details?.strengthExercises ?? []).some((exercise) => exercise.name.trim()),
  )

  const updateExercise = (id: string, update: (exercise: LiveExercise) => LiveExercise) => {
    setSession((previous) =>
      previous
        ? { ...previous, exercises: previous.exercises.map((exercise) => (exercise.id === id ? update(exercise) : exercise)) }
        : previous,
    )
  }

  const toggleSet = (exercise: LiveExercise, index: number) => {
    const willBeDone = !exercise.sets[index].done
    setSession((previous) => {
      if (!previous) return previous
      const exercises = previous.exercises.map((item) =>
        item.id === exercise.id
          ? { ...item, sets: item.sets.map((set, i) => (i === index ? { ...set, done: willBeDone } : set)) }
          : item,
      )
      return {
        ...previous,
        exercises,
        restEndsAt: willBeDone ? Date.now() + exercise.restSeconds * 1000 : previous.restEndsAt,
      }
    })
  }

  const shiftRest = (seconds: number) => {
    setSession((previous) =>
      previous?.restEndsAt ? { ...previous, restEndsAt: Math.max(Date.now(), previous.restEndsAt + seconds * 1000) } : previous,
    )
  }

  const finish = async () => {
    if (!session) return
    if (countDoneSets(session) === 0) {
      const discard = await confirm({
        title: 'Aucune série cochée',
        message: 'Coche les séries faites pour les retrouver dans ta séance. Abandonner quand même ?',
        confirmLabel: 'Abandonner la séance',
        cancelLabel: 'Continuer',
        tone: 'danger',
      })
      if (discard) setSession(null)
      return
    }
    const initialValues = buildWorkoutValues(session, Date.now(), todayKey())
    setSession(null)
    saveLiveSession(null)
    navigate('/workouts/new', { state: { initialValues } })
  }

  const abandon = async () => {
    const ok = await confirm({
      title: 'Abandonner la séance ?',
      message: 'Les séries cochées seront perdues.',
      confirmLabel: 'Abandonner',
      cancelLabel: 'Continuer',
      tone: 'danger',
    })
    if (ok) setSession(null)
  }

  // ------------------------------------------------------------------ Départ
  if (!session) {
    return (
      <main className="mx-auto w-full max-w-3xl px-4 py-6 text-slate-900 sm:px-6 sm:py-10">
        <section className="rounded-[2rem] border border-slate-900 bg-slate-900/[0.04] p-6 shadow-2xl sm:p-8">
          <p className="text-xs font-black uppercase tracking-[0.24em] text-azur-700">Séance en direct</p>
          <h1 className="mt-3 text-3xl font-black leading-tight text-slate-900 sm:text-4xl">
            Coche tes séries, le carnet compte le repos.
          </h1>
          <p className="mt-3 text-base leading-7 text-slate-700">
            Chaque série cochée lance le minuteur de repos. Tu vois ce que tu as soulevé la dernière fois, et la
            séance s’enregistre toute seule à la fin.
          </p>

          <form
            className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_auto]"
            onSubmit={(event) => {
              event.preventDefault()
              setSession({ title: freeTitle.trim() || 'Séance de musculation', startedAt: Date.now(), exercises: [createExercise()] })
            }}
          >
            <input
              value={freeTitle}
              onChange={(event) => setFreeTitle(event.target.value)}
              placeholder="Nom de la séance (ex : Haut du corps)"
              aria-label="Nom de la séance"
              className="w-full rounded-2xl bg-white px-4 py-3.5 font-semibold text-slate-900 ring-1 ring-slate-900 outline-none placeholder:text-slate-500 focus:ring-2 focus:ring-azur-400/60"
            />
            <button type="submit" className="rounded-full bg-azur-400 px-6 py-3.5 font-black text-white transition hover:bg-azur-400">
              Démarrer une séance libre
            </button>
          </form>
        </section>

        {(pastSessions.length > 0 || strengthTemplates.length > 0) && (
          <section className="mt-6 rounded-[2rem] border border-slate-900 bg-slate-900/[0.04] p-6 sm:p-8">
            <h2 className="text-xl font-black text-slate-900">Ou repars d’une séance connue</h2>
            <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {pastSessions.map((workout) => (
                <li key={workout.id}>
                  <button
                    type="button"
                    onClick={() => setSession(sessionFromStrengthExercises(workout.title, workout.details?.strengthExercises ?? []))}
                    className="w-full rounded-2xl bg-slate-900/5 p-4 text-left ring-1 ring-slate-900 transition hover:ring-azur-400/50"
                  >
                    <p className="font-black text-slate-900">{workout.title}</p>
                    <p className="mt-1 text-sm text-slate-600">
                      {(workout.details?.strengthExercises ?? []).length} exercices · {formatShortDate(workout.date)}
                    </p>
                  </button>
                </li>
              ))}
              {strengthTemplates.map((template) => (
                <li key={template.id}>
                  <button
                    type="button"
                    onClick={() => setSession(sessionFromStrengthExercises(template.name, template.payload.details?.strengthExercises ?? []))}
                    className="w-full rounded-2xl bg-slate-900/5 p-4 text-left ring-1 ring-slate-900 transition hover:ring-azur-400/50"
                  >
                    <p className="font-black text-slate-900">{template.name}</p>
                    <p className="mt-1 text-sm text-slate-600">Modèle · {(template.payload.details?.strengthExercises ?? []).length} exercices</p>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>
    )
  }

  // ------------------------------------------------------------------ En cours
  const doneSets = countDoneSets(session)
  const restLeft = restEndsAt ? Math.max(0, (restEndsAt - now) / 1000) : 0

  return (
    <main className="mx-auto w-full max-w-3xl px-4 pb-40 pt-4 text-slate-900 sm:px-6">
      <header className="sticky top-0 z-20 -mx-4 border-b border-slate-900 bg-white/90 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate font-black text-slate-900">{session.title}</p>
            <p className="text-sm font-semibold text-slate-600">
              <span className="tabular-nums">{formatClock((now - session.startedAt) / 1000)}</span> · {doneSets} série
              {doneSets > 1 ? 's' : ''}
            </p>
          </div>
          <button type="button" onClick={() => void finish()} className="shrink-0 rounded-full bg-azur-400 px-5 py-2.5 text-sm font-black text-white transition hover:bg-azur-400">
            Terminer
          </button>
        </div>
      </header>

      <div className="mt-4 space-y-4">
        {session.exercises.map((exercise, exerciseIndex) => {
          const last = findLastPerformance(workouts, exercise.name)
          return (
            <section key={exercise.id} className="rounded-[1.75rem] border border-slate-900 bg-slate-900/[0.04] p-4 sm:p-5">
              <div className="flex items-start gap-3">
                <input
                  value={exercise.name}
                  onChange={(event) => updateExercise(exercise.id, (item) => ({ ...item, name: event.target.value }))}
                  placeholder={`Exercice ${exerciseIndex + 1} (ex : Squat)`}
                  aria-label={`Nom de l’exercice ${exerciseIndex + 1}`}
                  className="min-w-0 flex-1 rounded-xl bg-transparent px-1 py-1 text-lg font-black text-slate-900 outline-none placeholder:text-slate-500 focus:ring-2 focus:ring-azur-400/50"
                />
                <select
                  value={exercise.restSeconds}
                  onChange={(event) => updateExercise(exercise.id, (item) => ({ ...item, restSeconds: Number(event.target.value) }))}
                  aria-label="Temps de repos"
                  className="shrink-0 rounded-full bg-white px-3 py-1.5 text-sm font-bold text-slate-800 ring-1 ring-slate-900"
                >
                  {[...new Set([...REST_CHOICES, exercise.restSeconds])].sort((a, b) => a - b).map((seconds) => (
                    <option key={seconds} value={seconds}>
                      Repos {formatClock(seconds)}
                    </option>
                  ))}
                </select>
              </div>

              {last && (
                <p className="mt-1 px-1 text-sm font-semibold text-azur-700">
                  Dernière fois ({formatShortDate(last.date)}) : {last.exercise.sets || '?'} × {last.exercise.reps || '?'}
                  {last.exercise.weight ? ` · ${last.exercise.weight.replace('.', ',')} kg` : ''}
                </p>
              )}

              <div className="mt-3 grid grid-cols-[2rem_minmax(0,1fr)_minmax(0,1fr)_3rem] items-center gap-2 px-1 text-xs font-black uppercase tracking-wide text-slate-500">
                <span>#</span>
                <span>Reps</span>
                <span>Kg</span>
                <span className="text-center">Fait</span>
              </div>

              <ul className="mt-1 space-y-2">
                {exercise.sets.map((set, index) => (
                  <li
                    key={index}
                    className={`grid grid-cols-[2rem_minmax(0,1fr)_minmax(0,1fr)_3rem] items-center gap-2 rounded-2xl px-1 py-1 transition ${
                      set.done ? 'bg-emerald-400/10' : ''
                    }`}
                  >
                    <span className="text-center font-black text-slate-600">{index + 1}</span>
                    <input
                      value={set.reps}
                      inputMode="numeric"
                      onChange={(event) =>
                        updateExercise(exercise.id, (item) => ({
                          ...item,
                          sets: item.sets.map((s, i) => (i === index ? { ...s, reps: event.target.value } : s)),
                        }))
                      }
                      aria-label={`Répétitions, série ${index + 1}`}
                      placeholder="8"
                      className="w-full rounded-xl bg-white px-3 py-2.5 text-center font-black text-slate-900 ring-1 ring-slate-900 outline-none focus:ring-2 focus:ring-azur-400/60"
                    />
                    <input
                      value={set.weight}
                      inputMode="decimal"
                      onChange={(event) =>
                        updateExercise(exercise.id, (item) => ({
                          ...item,
                          sets: item.sets.map((s, i) => (i === index ? { ...s, weight: event.target.value } : s)),
                        }))
                      }
                      aria-label={`Charge en kg, série ${index + 1}`}
                      placeholder="—"
                      className="w-full rounded-xl bg-white px-3 py-2.5 text-center font-black text-slate-900 ring-1 ring-slate-900 outline-none focus:ring-2 focus:ring-azur-400/60"
                    />
                    <button
                      type="button"
                      onClick={() => toggleSet(exercise, index)}
                      aria-pressed={set.done}
                      aria-label={set.done ? `Série ${index + 1} faite, annuler` : `Valider la série ${index + 1}`}
                      className={`mx-auto flex h-11 w-11 items-center justify-center rounded-full text-lg font-black transition ${
                        set.done ? 'bg-emerald-400 text-slate-950' : 'bg-slate-900/5 text-slate-600 ring-1 ring-slate-900 hover:ring-emerald-400/60'
                      }`}
                    >
                      ✓
                    </button>
                  </li>
                ))}
              </ul>

              <div className="mt-3 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() =>
                    updateExercise(exercise.id, (item) => {
                      const previous = item.sets[item.sets.length - 1]
                      return { ...item, sets: [...item.sets, { reps: previous?.reps ?? '', weight: previous?.weight ?? '', done: false }] }
                    })
                  }
                  disabled={exercise.sets.length >= 12}
                  className="rounded-full bg-slate-900/5 px-4 py-2 text-sm font-bold text-slate-800 ring-1 ring-slate-900 transition hover:bg-slate-900/10 disabled:opacity-40"
                >
                  + Série
                </button>
                <button
                  type="button"
                  onClick={() => updateExercise(exercise.id, (item) => ({ ...item, sets: item.sets.slice(0, -1) }))}
                  disabled={exercise.sets.length <= 1}
                  className="rounded-full px-4 py-2 text-sm font-bold text-slate-600 transition hover:text-slate-800 disabled:opacity-40"
                >
                  − Série
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setSession((previous) =>
                      previous ? { ...previous, exercises: previous.exercises.filter((item) => item.id !== exercise.id) } : previous,
                    )
                  }
                  className="ml-auto rounded-full px-4 py-2 text-sm font-bold text-slate-500 transition hover:text-red-700"
                >
                  Retirer l’exercice
                </button>
              </div>
            </section>
          )
        })}

        <button
          type="button"
          onClick={() => setSession((previous) => (previous ? { ...previous, exercises: [...previous.exercises, createExercise()] } : previous))}
          className="w-full rounded-[1.75rem] border border-dashed border-slate-900 p-5 font-black text-slate-800 transition hover:border-azur-400/60 hover:text-slate-900"
        >
          + Ajouter un exercice
        </button>

        <button type="button" onClick={() => void abandon()} className="w-full py-3 text-sm font-bold text-slate-500 transition hover:text-red-700">
          Abandonner la séance
        </button>
      </div>

      {restEndsAt && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-azur-400/30 bg-white/95 px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 backdrop-blur" role="timer" aria-live="off">
          <div className="mx-auto flex max-w-3xl items-center justify-between gap-3">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.24em] text-azur-700">Repos</p>
              <p className="text-4xl font-black tabular-nums text-slate-900">{formatClock(restLeft)}</p>
            </div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => shiftRest(-15)} className="rounded-full bg-slate-900/5 px-3 py-2.5 text-sm font-black text-slate-800 ring-1 ring-slate-900">
                −15 s
              </button>
              <button type="button" onClick={() => shiftRest(15)} className="rounded-full bg-slate-900/5 px-3 py-2.5 text-sm font-black text-slate-800 ring-1 ring-slate-900">
                +15 s
              </button>
              <button
                type="button"
                onClick={() => setSession((previous) => (previous ? { ...previous, restEndsAt: null } : previous))}
                className="rounded-full bg-azur-400 px-4 py-2.5 text-sm font-black text-white"
              >
                Passer
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
