import { useEffect, useState } from 'react'

import { normalizeExerciseName } from '../../lib/exercisePicker'
import type { SportCategoryId } from '../../types/workout'
import { ChloeFigure, getActivityFigure } from '../exercise-figures'

/** Au-delà, les cartes suivantes se déplient à la demande. */
const VISIBLE = 9

type ActivityCardsProps = {
  category: SportCategoryId
  title: string
  names: readonly string[]
  selected: readonly string[]
  onToggle: (name: string) => void
}

/** Cartes illustrées d'un sport : on touche pour choisir, on retouche pour retirer. */
export function ActivityCards({ category, title, names, selected, onToggle }: ActivityCardsProps) {
  const [expanded, setExpanded] = useState(false)
  const [justAdded, setJustAdded] = useState<string | null>(null)

  // La carte qu'on vient de choisir s'anime trois fois, puis s'arrête.
  useEffect(() => {
    if (!justAdded) return
    const timer = window.setTimeout(() => setJustAdded(null), 3300)
    return () => window.clearTimeout(timer)
  }, [justAdded])

  const chosen = new Set(selected.map(normalizeExerciseName))
  const isSelected = (name: string) => chosen.has(normalizeExerciseName(name))
  // Une carte choisie reste visible même quand la liste est repliée.
  const shown = expanded ? names : names.filter((name, index) => index < VISIBLE || isSelected(name))
  const hidden = names.length - shown.length

  return (
    <fieldset className="min-w-0">
      <legend className="text-sm font-bold text-slate-800">{title}</legend>

      <div className={`mt-2 grid gap-2 ${
          names.length === 4 ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-3 lg:grid-cols-6'
        }`}>
        {shown.map((name) => {
          const figure = getActivityFigure(category, name)
          const active = isSelected(name)
          return (
            <button
              key={name}
              type="button"
              aria-pressed={active}
              onClick={() => {
                if (!active) setJustAdded(name)
                onToggle(name)
              }}
              className={`exercise-card relative flex min-w-0 flex-col rounded-2xl p-1.5 transition ${
                active
                  ? 'border-2 border-azur-500 bg-azur-50'
                  : 'border border-slate-900 bg-white hover:bg-azur-50'
              }`}
            >
              <span className="block aspect-[6/5] overflow-hidden rounded-xl bg-slate-50">
                {figure ? (
                  <ChloeFigure figure={figure} animate={justAdded === name} className="h-full w-full" />
                ) : null}
              </span>

              <span className="flex min-h-9 flex-1 items-center justify-center text-center text-xs font-black leading-tight text-slate-900 sm:text-sm">
                {name}
              </span>

              {active ? (
                <span
                  aria-hidden="true"
                  className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full border-2 border-slate-900 bg-azur-500 text-xs font-black text-white"
                >
                  ✓
                </span>
              ) : null}
            </button>
          )
        })}
      </div>

      {hidden > 0 || expanded ? (
        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          className="mt-2 w-full rounded-full border border-slate-900 bg-white px-4 py-2 text-sm font-black text-slate-800 transition hover:bg-azur-50"
        >
          {expanded ? 'Voir moins' : `Voir ${hidden} de plus`}
        </button>
      ) : null}
    </fieldset>
  )
}
