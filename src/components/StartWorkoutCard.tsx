import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'

import { SPORT_CATEGORIES } from '../data/sportOptions'
import { getTodayDateKey } from '../lib/dateKeys'
import { normalizeExerciseName } from '../lib/exercisePicker'
import { templateFromPlanned } from '../lib/plannedStart'
import { buildStartChoices, lastTimeLabel, type StartChoice } from '../lib/startChoices'
import type { LiveSession } from '../lib/liveSession'
import { useQuickStart } from '../lib/useQuickStart'
import type { PlannedWorkout } from '../types/plannedWorkout'
import type { Workout } from '../types/workout'
import type { WorkoutTemplate } from '../types/workoutTemplate'

const emojiOf = (category: string) => SPORT_CATEGORIES.find((item) => item.id === category)?.emoji ?? '🏅'

function PlayIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-4 w-4">
      <path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5Z" />
    </svg>
  )
}

/** Écran de départ : la séance se lance d'un toucher, sans chercher son modèle. */
export default function StartWorkoutCard({
  workouts,
  templates,
  plannedWorkouts,
  onUpdateTemplate,
  onStart,
  children,
}: {
  workouts: Workout[]
  templates: WorkoutTemplate[]
  plannedWorkouts: PlannedWorkout[]
  onUpdateTemplate: (template: WorkoutTemplate) => Promise<boolean>
  onStart: (session: LiveSession) => void
  /** Séance libre, sous les propositions. */
  children: ReactNode
}) {
  const [today] = useState(getTodayDateKey)
  const start = useQuickStart({ workouts, templates, onUpdateTemplate, onStart })

  const planned = plannedWorkouts.find((item) => item.date === today)
  const choices = buildStartChoices(workouts, templates, today, Infinity)
    .filter((item) => !planned || normalizeExerciseName(item.title) !== normalizeExerciseName(planned.title))
    .slice(0, 12)

  const startPlanned = () => {
    if (!planned) return
    const template = templateFromPlanned(planned, templates, workouts)
    const choice: StartChoice = {
      key: planned.id,
      title: planned.title,
      category: planned.category,
      exercises: (template.payload.details?.strengthExercises ?? []).filter((exercise) => exercise.name.trim()),
      template,
    }
    void start(choice, planned.id)
  }

  return (
    <section className="rounded-3xl bg-white p-5 shadow-md md:p-8">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-xl text-slate-900 sm:text-3xl">
          Démarrer une séance
        </h1>
        <Link to="/templates" className="shrink-0 text-sm font-black text-azur-700 underline">
          Mes modèles
        </Link>
      </div>

      {planned ? (
        <button
          type="button"
          onClick={startPlanned}
          aria-label={`Démarrer la séance prévue aujourd’hui\u00a0: ${planned.title}`}
          className="mt-4 flex w-full items-center gap-3 rounded-2xl border border-slate-900 bg-azur-500 p-4 text-left text-white shadow-sm transition hover:bg-azur-600"
        >
          <span aria-hidden="true" className="text-2xl">{emojiOf(planned.category)}</span>
          <span className="min-w-0 flex-1">
            <span className="block text-sm font-bold">Prévue aujourd’hui</span>
            <span className="line-clamp-2 break-words text-lg font-black">{planned.title}</span>
          </span>
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-slate-900 bg-white text-slate-900">
            <PlayIcon />
          </span>
        </button>
      ) : null}

      {choices.length > 0 ? (
        <ul className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {choices.map((choice) => (
            <li key={choice.key} className="min-w-0">
              <button
                type="button"
                onClick={() => void start(choice)}
                aria-label={`Démarrer ${choice.title}`}
                className="flex h-full w-full items-center gap-3 rounded-2xl border border-slate-900 bg-white px-3 py-2.5 text-left transition hover:bg-azur-50"
              >
                <span aria-hidden="true" className="text-2xl">{emojiOf(choice.category)}</span>
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-2 break-words font-black leading-tight text-slate-900">{choice.title}</span>
                  <span className="mt-0.5 block truncate text-xs font-semibold text-slate-600">
                    {choice.exercises.length > 0
                      ? `${choice.exercises.length} exo${choice.exercises.length > 1 ? 's' : ''} · `
                      : ''}
                    {lastTimeLabel(choice.lastDate, today)}
                  </span>
                </span>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-900 bg-azur-500 text-white">
                  <PlayIcon />
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}

      {children}
    </section>
  )
}
