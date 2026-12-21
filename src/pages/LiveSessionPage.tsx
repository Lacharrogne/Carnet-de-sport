import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { useDialogs } from '../context/dialogContext'
import {
  buildRestartChoices,
  buildWorkoutValues,
  cascadeSetChange,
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
import { PopSlider } from '../components/ui/PopSlider'
import { LiveSetSliders } from '../components/live-session/LiveSetSliders'
import { firstNumberIn, formatRest, REST_MAX, REST_MIN, REST_STEP, restZone } from '../lib/sliderValues'
import type { WorkoutTemplate } from '../types/workoutTemplate'

type LiveSessionPageProps = {
  workouts: Workout[]
  templates: WorkoutTemplate[]
}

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
  // Série dépliée par exercice (-1 : toutes repliées) ; absente = la prochaine à faire.
  const [focusSet, setFocusSet] = useState<Record<string, number>>({})

  useEffect(() => {
    document.title = 'Séance en direct · Carnet de sport'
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

  // Une seule liste, sans doublon : dernière séance de ce nom, sinon le modèle.
  const restartChoices = useMemo(() => buildRestartChoices(workouts, templates), [workouts, templates])

  const updateExercise = (id: string, update: (exercise: LiveExercise) => LiveExercise) => {
    setSession((previous) =>
      previous
        ? { ...previous, exercises: previous.exercises.map((exercise) => (exercise.id === id ? update(exercise) : exercise)) }
        : previous,
    )
  }

  const toggleSet = (exercise: LiveExercise, index: number) => {
    const willBeDone = !exercise.sets[index].done
    if (willBeDone) {
      setFocusSet((previous) => {
        const next = { ...previous }
        delete next[exercise.id]
        return next
      })
    }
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
        <section className="rounded-[2rem] border border-slate-900 bg-white p-5 shadow-2xl sm:p-8">
          <p className="text-xs font-black uppercase tracking-[0.24em] text-azur-700">Séance en direct</p>
          <h1 className="mt-2 text-2xl font-black leading-tight text-slate-900 sm:text-4xl">
            Coche tes séries, le carnet compte le repos.
          </h1>
          <p className="mt-2 text-sm leading-6 text-slate-700 sm:text-base sm:leading-7">
            Chaque série cochée lance le minuteur de repos, et la séance s’enregistre à la fin.
          </p>

          {restartChoices.length > 0 && (
            <div className="mt-5">
              <h2 className="text-lg font-black text-slate-900 sm:text-xl">Repars d’une séance connue</h2>
              <p className="mt-1 text-sm text-slate-600">Tes dernières charges sont reprises.</p>
              <ul className="mt-4 grid grid-cols-2 gap-2 sm:gap-3">
                {restartChoices.map((choice) => (
                  <li key={choice.key} className="min-w-0">
                    <button
                      type="button"
                      onClick={() => setSession(sessionFromStrengthExercises(choice.title, choice.exercises))}
                      className="w-full rounded-2xl bg-white px-3 py-2.5 text-left ring-1 ring-slate-900 transition hover:bg-azur-50"
                    >
                      <p className="truncate font-black text-slate-900">{choice.title}</p>
                      <p className="truncate text-xs text-slate-600">
                        {choice.exercises.filter((exercise) => exercise.name.trim()).length} exos ·{' '}
                        {choice.lastDate ? formatShortDate(choice.lastDate) : 'modèle'}
                      </p>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <h2 className={`${restartChoices.length > 0 ? 'mt-6' : 'mt-5'} text-lg font-black text-slate-900 sm:text-xl`}>
            {restartChoices.length > 0 ? 'Ou démarre une séance libre' : 'Démarre une séance'}
          </h2>
          <form
            className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_auto]"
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
              className="w-full rounded-2xl bg-white px-4 py-3.5 font-semibold text-slate-900 ring-1 ring-slate-900 outline-none placeholder:text-slate-500 focus:shadow-md"
            />
            <button type="submit" className="rounded-full bg-azur-400 px-6 py-3.5 font-black text-white transition hover:bg-azur-400">
              Démarrer
            </button>
          </form>
        </section>
      </main>
    )
  }

  // ------------------------------------------------------------------ En cours
  const doneSets = countDoneSets(session)
  const restLeft = restEndsAt ? Math.max(0, (restEndsAt - now) / 1000) : 0

  return (
    <main className="mx-auto w-full max-w-3xl px-4 pb-40 pt-4 text-slate-900 sm:px-6">
      <header className="sticky top-0 z-20 -mx-4 border-b border-slate-900 bg-white px-4 py-3 sm:-mx-6 sm:px-6">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate font-black text-slate-900">{session.title}</p>
            <p className="text-sm font-semibold text-slate-600">
              <span className="tabular-nums">{formatClock((now - session.startedAt) / 1000)}</span> · {doneSets} série
              {doneSets > 1 ? 's' : ''}
            </p>
          </div>
          <button type="button" data-burst="🏆,🎉,💪,⚡" data-burst-count="16" onClick={() => void finish()} className="shrink-0 rounded-full bg-azur-400 px-5 py-2.5 text-sm font-black text-white transition hover:bg-azur-400">
            Terminer
          </button>
        </div>
      </header>

      <div className="mt-4 space-y-4">
        {session.exercises.map((exercise, exerciseIndex) => {
          const last = findLastPerformance(workouts, exercise.name)
          const lastReps = last ? firstNumberIn(last.exercise.reps) : null
          const lastWeightValue = last ? firstNumberIn(last.exercise.weight) : null
          const lastWeight = lastWeightValue && lastWeightValue > 0 ? lastWeightValue : null
          // Série ouverte : celle que la personne a touchée, sinon la première à faire.
          const chosen = focusSet[exercise.id]
          const activeSet = chosen !== undefined ? chosen : exercise.sets.findIndex((set) => !set.done)
          return (
            <section key={exercise.id} className="rounded-[1.75rem] border border-slate-900 bg-white p-4 sm:p-5">
              <div className="flex items-start gap-3">
                <input
                  value={exercise.name}
                  onChange={(event) => updateExercise(exercise.id, (item) => ({ ...item, name: event.target.value }))}
                  placeholder={`Exercice ${exerciseIndex + 1} (ex : Squat)`}
                  aria-label={`Nom de l’exercice ${exerciseIndex + 1}`}
                  className="min-w-0 flex-1 rounded-xl bg-transparent px-1 py-1 text-lg font-black text-slate-900 outline-none placeholder:text-slate-500 focus:shadow-md"
                />
              </div>

              {last && (
                <p className="mt-1 px-1 text-sm font-semibold text-azur-700">
                  Dernière fois ({formatShortDate(last.date)}) : {last.exercise.sets || '?'} × {last.exercise.reps || '?'}
                  {last.exercise.weight ? ` · ${last.exercise.weight.replace('.', ',')} kg` : ''}
                </p>
              )}

              <div className="mt-2">
                <PopSlider
                  label="Repos entre les séries"
                  value={exercise.restSeconds}
                  min={REST_MIN}
                  max={REST_MAX}
                  step={REST_STEP}
                  format={formatRest}
                  onChange={(value) => updateExercise(exercise.id, (item) => ({ ...item, restSeconds: value }))}
                  zone={restZone}
                />
              </div>

              <ul className="mt-3 space-y-2">
                {exercise.sets.map((set, index) => {
                  const isCurrent = index === activeSet
                  const summary = [
                    set.reps.trim() ? `${set.reps.trim()} reps` : null,
                    set.weight.trim()
                      ? firstNumberIn(set.weight) === 0
                        ? 'Poids du corps'
                        : `${set.weight.trim().replace('.', ',')} kg`
                      : null,
                  ]
                    .filter(Boolean)
                    .join(' · ')
                  return (
                    <li key={index}>
                      <div
                        className={`grid grid-cols-[2.25rem_minmax(0,1fr)_3rem] items-center gap-2 rounded-2xl px-1 py-1 transition ${
                          set.done ? 'bg-emerald-400/10' : isCurrent ? 'bg-azur-50' : ''
                        }`}
                      >
                        <span
                          className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-black ${
                            isCurrent ? 'bg-azur-500 text-white' : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {index + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => setFocusSet((previous) => ({ ...previous, [exercise.id]: isCurrent ? -1 : index }))}
                          aria-expanded={isCurrent}
                          aria-label={`Série ${index + 1} : ${summary || 'à régler'}. ${isCurrent ? 'Replier' : 'Modifier'}`}
                          className="min-w-0 truncate rounded-xl px-2 py-2 text-left font-black text-slate-900 transition hover:bg-azur-50"
                        >
                          {summary || <span className="font-semibold text-slate-500">À régler</span>}
                          {!isCurrent ? <span className="ml-2 text-xs font-bold text-azur-700">Modifier</span> : null}
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleSet(exercise, index)}
                          aria-pressed={set.done}
                          aria-label={set.done ? `Série ${index + 1} faite, annuler` : `Valider la série ${index + 1}`}
                          className={`mx-auto flex h-11 w-11 items-center justify-center rounded-full text-lg font-black transition ${
                            set.done ? 'live-set-done bg-emerald-400 text-slate-950' : 'bg-white text-slate-600 ring-1 ring-slate-900 hover:ring-emerald-400/60'
                          }`}
                        >
                          ✓
                        </button>
                      </div>

                      {isCurrent ? (
                        <LiveSetSliders
                          key={`${exercise.id}-${index}-${exercise.name}`}
                          set={set}
                          setNumber={index + 1}
                          lastReps={lastReps}
                          lastWeight={lastWeight}
                          onChange={(patch) =>
                            updateExercise(exercise.id, (item) => ({
                              ...item,
                              sets: cascadeSetChange(item.sets, index, patch),
                            }))
                          }
                          onValidate={() => toggleSet(exercise, index)}
                        />
                      ) : null}
                    </li>
                  )
                })}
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
                  className="rounded-full bg-white px-4 py-2 text-sm font-bold text-slate-800 ring-1 ring-slate-900 transition hover:bg-azur-50 disabled:opacity-40"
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
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-azur-400/30 bg-white px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4" role="timer" aria-live="off">
          <div className="mx-auto flex max-w-3xl items-center justify-between gap-3">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.24em] text-azur-700">Repos</p>
              <p className="text-4xl font-black tabular-nums text-slate-900">{formatClock(restLeft)}</p>
            </div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => shiftRest(-15)} className="rounded-full bg-white px-3 py-2.5 text-sm font-black text-slate-800 ring-1 ring-slate-900">
                −15 s
              </button>
              <button type="button" onClick={() => shiftRest(15)} className="rounded-full bg-white px-3 py-2.5 text-sm font-black text-slate-800 ring-1 ring-slate-900">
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
