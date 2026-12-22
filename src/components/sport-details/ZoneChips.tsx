import { useState } from 'react'

import { zonesFor } from '../../data/sportActivities'
import { normalizeExerciseName } from '../../lib/exercisePicker'
import { splitNames, toggleName } from '../../lib/programText'
import type { SportCategoryId } from '../../types/workout'

type ZoneChipsProps = {
  category: SportCategoryId
  value: string
  onChange: (value: string) => void
}

/** Zones travaillées en pastilles ; celles tapées à la main s'ajoutent à la suite. */
export function ZoneChips({ category, value, onChange }: ZoneChipsProps) {
  const [draft, setDraft] = useState<string | null>(null)
  const chosen = splitNames(value)
  const keys = new Set(chosen.map(normalizeExerciseName))
  const usual = zonesFor(category)
  const usualKeys = new Set(usual.map(normalizeExerciseName))
  const zones = [...usual, ...chosen.filter((zone) => !usualKeys.has(normalizeExerciseName(zone)))]

  const addDraft = () => {
    const added = splitNames(draft ?? '').filter((zone) => !keys.has(normalizeExerciseName(zone)))
    if (added.length > 0) onChange([...chosen, ...added].join(', '))
    setDraft(null)
  }

  return (
    <fieldset className="min-w-0">
      <legend className="text-sm font-bold text-slate-800">Zones travaillées</legend>

      <div className="mt-2 flex flex-wrap gap-1.5">
        {zones.map((zone) => {
          const active = keys.has(normalizeExerciseName(zone))
          return (
            <button
              key={zone}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(toggleName(chosen, zone).join(', '))}
              className={`max-w-full truncate rounded-full border border-slate-900 px-3 py-1.5 text-sm font-black transition ${
                active ? 'bg-azur-500 text-white' : 'bg-white text-slate-800 hover:bg-azur-50'
              }`}
            >
              {zone}
            </button>
          )
        })}

        {draft === null ? (
          <button
            type="button"
            onClick={() => setDraft('')}
            className="rounded-full border border-dashed border-azur-600 bg-azur-50 px-3 py-1.5 text-sm font-black text-azur-700 transition hover:bg-azur-100"
          >
            + Autre
          </button>
        ) : (
          <input
            autoFocus
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onBlur={addDraft}
            onKeyDown={(event) => {
              if (event.key !== 'Enter' && event.key !== 'Escape') return
              // Entrée ne doit pas envoyer tout le formulaire.
              event.preventDefault()
              if (event.key === 'Enter') addDraft()
              else setDraft(null)
            }}
            enterKeyHint="done"
            aria-label="Autre zone"
            placeholder="Ex : lombaires"
            className="w-36 rounded-full border-2 border-slate-900 bg-white px-3 py-1 text-base font-bold text-slate-900 outline-none focus:shadow-sm"
          />
        )}
      </div>
    </fieldset>
  )
}
