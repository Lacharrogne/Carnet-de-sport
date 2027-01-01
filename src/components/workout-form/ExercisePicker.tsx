import { useEffect, useMemo, useState, type KeyboardEvent } from 'react'

import { EXERCISE_GROUPS, isMachineExercise } from '../../data/exerciseLibrary'
import {
  getUsualExercises,
  hasExactMatch,
  isExerciseSelected,
  searchExercises,
  type ExerciseChoice,
} from '../../lib/exercisePicker'
import type { Workout } from '../../types/workout'
import { ChloeFigure, getExerciseFigure } from '../exercise-figures'

const USUAL = 'Vos habituels'

type ExercisePickerProps = {
  exercises: { name: string }[]
  workouts: Workout[]
  onToggle: (name: string) => void
  onDone: () => void
  /** Bouton du bas ; sinon « Valider N exercices ». */
  doneLabel?: string
  /** Pour remplacer un exercice : son groupe d'abord, sans ceux de la séance. */
  replacing?: { zone?: string }
}

/** Pictogramme pour un exercice qui n'a pas encore son illustration. */
function DumbbellIcon() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" focusable="false" className="h-12 w-12 text-slate-300">
      <path
        d="M10 18v12M16 14v20M32 14v20M38 18v12M16 24h16"
        fill="none"
        stroke="currentColor"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </svg>
  )
}

function ExerciseCard({
  choice,
  selected,
  animate,
  onToggle,
}: {
  choice: ExerciseChoice
  selected: boolean
  animate: boolean
  onToggle: (name: string) => void
}) {
  const figure = getExerciseFigure(choice.name)

  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={() => onToggle(choice.name)}
      className={`exercise-card relative flex flex-col items-stretch gap-1.5 rounded-2xl p-2 text-left transition ${
        selected
          ? 'border-2 border-azur-500 bg-azur-50'
          : 'border border-slate-900 bg-white hover:bg-azur-50'
      }`}
    >
      <span className="flex aspect-[6/5] items-center justify-center overflow-hidden rounded-xl bg-slate-50">
        {figure ? (
          <ChloeFigure figure={figure} animate={animate} className="h-full w-full" />
        ) : (
          <DumbbellIcon />
        )}
      </span>

      <span className="px-1 pb-0.5 text-center text-sm font-black leading-tight text-slate-900">
        {choice.name}
      </span>

      {selected ? (
        <span
          aria-hidden="true"
          className="absolute right-1.5 top-1.5 flex h-7 w-7 items-center justify-center rounded-full border-2 border-slate-900 bg-azur-500 text-sm font-black text-white"
        >
          ✓
        </span>
      ) : null}
    </button>
  )
}

/**
 * Choix des exercices en cartes illustrées : une rangée de groupes
 * musculaires, une recherche qui fouille tous les groupes, et un toucher
 * pour ajouter (ou retirer) un exercice de la séance.
 */
export function ExercisePicker({ exercises, workouts, onToggle, onDone, doneLabel, replacing }: ExercisePickerProps) {
  const usual = useMemo(() => getUsualExercises(workouts, EXERCISE_GROUPS), [workouts])
  const zones = useMemo(
    () => [...(usual.length > 0 ? [USUAL] : []), ...EXERCISE_GROUPS.map((group) => group.zone)],
    [usual],
  )
  const [zone, setZone] = useState(() =>
    zones.find((name) => name === replacing?.zone) ?? (usual.length >= 3 ? USUAL : EXERCISE_GROUPS[0].zone),
  )
  const [machinesOnly, setMachinesOnly] = useState(false)
  const [query, setQuery] = useState('')
  const [justAdded, setJustAdded] = useState<string | null>(null)

  // L'exercice qu'on vient d'ajouter s'anime trois fois, puis s'arrête.
  useEffect(() => {
    if (!justAdded) return
    const timer = window.setTimeout(() => setJustAdded(null), 3300)
    return () => window.clearTimeout(timer)
  }, [justAdded])

  const trimmedQuery = query.trim()
  const found: ExerciseChoice[] = trimmedQuery
    ? searchExercises(trimmedQuery, EXERCISE_GROUPS)
    : zone === USUAL
      ? usual
      : (EXERCISE_GROUPS.find((group) => group.zone === zone)?.exercises ?? []).map((name) => ({
          name,
          zone,
        }))
  const choices = found.filter(
    (choice) =>
      (!machinesOnly || isMachineExercise(choice.name)) &&
      !(replacing && isExerciseSelected(exercises, choice.name)),
  )
  const canAddCustom = trimmedQuery.length >= 2 && !hasExactMatch(trimmedQuery, found)

  const toggle = (name: string) => {
    if (!isExerciseSelected(exercises, name)) setJustAdded(name)
    onToggle(name)
  }

  const handleSearchKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key !== 'Enter') return
    // Entrée ne doit pas envoyer tout le formulaire de séance.
    event.preventDefault()
    if (choices.length === 1) {
      toggle(choices[0].name)
      setQuery('')
    } else if (choices.length === 0 && canAddCustom) {
      toggle(trimmedQuery)
      setQuery('')
    }
  }

  const count = exercises.filter((exercise) => exercise.name.trim()).length

  return (
    <section aria-label="Choisir des exercices" className="mt-4 bg-white rounded-3xl shadow-sm p-5 md:p-6">
      <label className="block">
        <span className="sr-only">Chercher un exercice</span>
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          onKeyDown={handleSearchKeyDown}
          placeholder="Chercher un exercice"
          enterKeyHint="search"
          className="pop-field"
        />
      </label>

      {trimmedQuery ? null : (
        <div className="mt-3 flex flex-wrap gap-1.5 sm:gap-2">
          {zones.map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={zone === name}
              onClick={() => setZone(name)}
              className={`rounded-full px-3 py-1.5 text-xs font-black transition sm:px-4 sm:py-2 sm:text-sm ${
                zone === name
                  ? 'border border-slate-900 bg-azur-500 text-white'
                  : 'border border-slate-900 bg-white text-slate-800 hover:bg-azur-50'
              }`}
            >
              {name}
            </button>
          ))}
        </div>
      )}

      <button
        type="button"
        role="switch"
        aria-checked={machinesOnly}
        onClick={() => setMachinesOnly(!machinesOnly)}
        className="mt-3 flex items-center gap-2 rounded-full py-1 pr-2 text-left text-sm font-black text-slate-900"
      >
        <span
          aria-hidden="true"
          className={`flex h-6 w-11 shrink-0 items-center rounded-full border-2 border-slate-900 px-0.5 transition-colors ${
            machinesOnly ? 'bg-azur-500' : 'bg-slate-100'
          }`}
        >
          <span
            className={`h-4 w-4 rounded-full border-2 border-slate-900 bg-white transition-transform ${
              machinesOnly ? 'translate-x-5' : ''
            }`}
          />
        </span>
        Machines et poulies seulement
      </button>

      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
        {choices.map((choice) => (
          <ExerciseCard
            key={choice.name}
            choice={choice}
            selected={isExerciseSelected(exercises, choice.name)}
            animate={justAdded === choice.name}
            onToggle={toggle}
          />
        ))}

        {canAddCustom ? (
          <button
            type="button"
            onClick={() => {
              toggle(trimmedQuery)
              setQuery('')
            }}
            className="flex min-h-32 flex-col items-center justify-center gap-1 rounded-2xl border border-dashed border-azur-600 bg-azur-50 p-3 text-center transition hover:bg-azur-100"
          >
            <span className="text-2xl font-black text-azur-700">+</span>
            <span className="text-sm font-black leading-tight text-azur-700">
              Ajouter «&nbsp;{trimmedQuery}&nbsp;»
            </span>
          </button>
        ) : null}
      </div>

      {choices.length === 0 && !canAddCustom ? (
        <p className="mt-3 text-sm text-slate-600">
          {machinesOnly ? 'Aucune machine ici.' : 'Aucun exercice ne correspond.'}
        </p>
      ) : null}

      <button
        type="button"
        onClick={onDone}
        className="pop-btn pop-btn-primary mt-4 w-full"
      >
        {doneLabel ??
          (count === 0
            ? 'Fermer'
            : `Valider ${count} exercice${count > 1 ? 's' : ''}`)}
      </button>
    </section>
  )
}
