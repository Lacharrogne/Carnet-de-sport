import { useState } from 'react'
import Button from '../ui/Button'
import TrendLineChart from '../charts/TrendLineChart'
import type { BodyWeightEntry } from '../../types/bodyWeight'
import { formatDecimal, parseDecimal, sanitizeDecimalInput } from '../../lib/numberInput'
import {
  getTodayKey,
  formatShortDate,
  formatLongDate,
  getWeightProjection,
  formatWeight,
} from './bodyHelpers'

export function WeightTrackingSection({
  entries,
  goalWeight,
  onGoalWeightChange,
  onAddEntry,
  onDeleteEntry,
}: {
  entries: BodyWeightEntry[]
  goalWeight: number
  onGoalWeightChange: (value: number) => void
  onAddEntry: (entry: BodyWeightEntry) => void
  onDeleteEntry: (entryId: string) => void
}) {
  const [date, setDate] = useState(() => getTodayKey())
  const [weightInput, setWeightInput] = useState('')

  const sorted = [...entries].sort((a, b) => a.date.localeCompare(b.date))
  const first = sorted[0] ?? null
  const last = sorted[sorted.length - 1] ?? null
  const totalDelta = first && last ? last.weight - first.weight : 0

  const chartPoints = sorted.map((entry) => ({
    label: formatShortDate(entry.date),
    fullLabel: formatLongDate(entry.date),
    value: entry.weight,
  }))

  const projection = getWeightProjection(sorted, goalWeight)

  const [weightError, setWeightError] = useState('')
  // Texte tel que tapé : « 68, » doit rester affiché avant « 68,5 ».
  const [goalText, setGoalText] = useState(() => formatDecimal(goalWeight > 0 ? goalWeight : undefined))
  const shownGoal = (parseDecimal(goalText) ?? 0) === goalWeight ? goalText : formatDecimal(goalWeight > 0 ? goalWeight : undefined)

  const handleAdd = () => {
    const parsed = Number(weightInput.replace(',', '.'))

    if (!date || !(parsed >= 20 && parsed <= 500)) {
      setWeightError('Indiquez une date et un poids entre 20 et 500 kg.')
      return
    }

    setWeightError('')

    onAddEntry({
      id: `w-${date}`,
      date,
      weight: Math.round(parsed * 10) / 10,
    })

    setWeightInput('')
  }

  return (
    <section className="mt-8 bg-white rounded-3xl shadow-sm p-5 md:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="pop-eyebrow">
            Suivi du poids
          </p>

          <h2 className="mt-2 text-slate-900 text-2xl">
            Votre évolution, semaine après semaine
          </h2>
        </div>

        {last ? (
          <div className="rounded-2xl border border-azur-200 bg-azur-50 px-4 py-3 text-right">
            <p className="text-sm text-azur-700">Poids actuel</p>
            <p className="mt-1 text-2xl font-black text-slate-900">
              {formatWeight(last.weight)} kg
            </p>
          </div>
        ) : null}
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-[1.4fr_1fr]">
        <div>
          {chartPoints.length >= 2 ? (
            <>
              <TrendLineChart
                data={chartPoints}
                formatValue={(value) => `${formatWeight(value)} kg`}
                yBaseline="auto"
              />

              <div className="mt-4 flex flex-wrap gap-3">
                <WeightBadge
                  label="Depuis le début"
                  value={`${totalDelta > 0 ? '+' : ''}${formatWeight(
                    totalDelta,
                  )} kg`}
                  positive={isGoingToGoal(totalDelta, last?.weight ?? 0, goalWeight)}
                />

                {goalWeight > 0 && last ? (
                  <WeightBadge
                    label="Reste vers l’objectif"
                    value={`${formatWeight(
                      Math.abs(last.weight - goalWeight),
                    )} kg`}
                    neutral
                  />
                ) : null}
              </div>

              {projection ? (
                <div className="mt-4 rounded-3xl border border-azur-400/10 bg-azur-400/5 p-5">
                  <p className="font-black text-slate-900">Projection</p>
                  <p className="mt-2 text-sm leading-6 text-slate-700">
                    {projection}
                  </p>
                </div>
              ) : null}
            </>
          ) : (
            <div className="flex h-48 items-center justify-center rounded-3xl border border-dashed border-slate-900 bg-white p-6 text-center text-sm text-slate-600">
              Ajoutez au moins deux pesées pour voir votre courbe d’évolution.
            </div>
          )}
        </div>

        <div className="space-y-5">
          <div className="p-5 rounded-2xl border border-slate-200 bg-slate-50">
            <p className="text-sm font-black text-slate-900">Ajouter une pesée</p>

            <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="block space-y-2">
                <span className="text-xs font-bold text-slate-600">Date</span>
                <input
                  type="date"
                  value={date}
                  max={getTodayKey()}
                  onChange={(event) => setDate(event.target.value)}
                  className="pop-field"
                />
              </label>

              <label className="block space-y-2">
                <span className="text-xs font-bold text-slate-600">
                  Poids (kg)
                </span>
                <input
                  type="text"
                  inputMode="decimal"
                  value={weightInput}
                  placeholder="Ex&nbsp;: 72,3"
                  onChange={(event) =>
                    setWeightInput(sanitizeDecimalInput(event.target.value))
                  }
                  className="pop-field"
                />
              </label>
            </div>

            {weightError ? (
              <p role="alert" className="mt-3 text-sm font-bold text-red-700">{weightError}</p>
            ) : null}

            <Button size="lg" fullWidth onClick={handleAdd} className="mt-4">
              Enregistrer la pesée
            </Button>
          </div>

          <label className="block rounded-2xl border border-slate-200 bg-slate-50 p-4">
            <span className="text-sm font-black text-slate-900">Poids cible</span>
            <div className="mt-3 flex items-center gap-3">
              <input
                type="text"
                inputMode="decimal"
                value={shownGoal}
                placeholder="Ex&nbsp;: 68"
                onChange={(event) => {
                  const typed = sanitizeDecimalInput(event.target.value)
                  if ((parseDecimal(typed) ?? 0) > 500) return
                  setGoalText(typed)
                  onGoalWeightChange(parseDecimal(typed) ?? 0)
                }}
                className="pop-field"
              />
              <span className="text-sm font-bold text-slate-600">kg</span>
            </div>
          </label>

          {sorted.length > 0 ? (
            <div className="p-5 rounded-2xl border border-slate-200 bg-slate-50">
              <p className="text-sm font-black text-slate-900">Dernières pesées</p>

              <ul className="mt-3 space-y-2">
                {[...sorted]
                  .reverse()
                  .slice(0, 5)
                  .map((entry) => (
                    <li
                      key={entry.id}
                      className="flex items-center justify-between gap-3 rounded-2xl border border-slate-900/10 bg-white px-4 py-2.5"
                    >
                      <span className="text-sm font-bold text-slate-700">
                        {formatLongDate(entry.date)}
                      </span>

                      <span className="flex items-center gap-3">
                        <span className="text-sm font-black text-slate-900">
                          {formatWeight(entry.weight)} kg
                        </span>
                        <button
                          type="button"
                          onClick={() => onDeleteEntry(entry.id)}
                          className="text-xs font-black text-red-700/80 transition hover:text-red-700"
                          aria-label={`Supprimer la pesée du ${formatLongDate(entry.date)}`}
                          title="Supprimer"
                        >
                          ✕
                        </button>
                      </span>
                    </li>
                  ))}
              </ul>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  )
}

/** Vert quand le poids va vers la cible ; sans cible, rien n'est mauvais. */
function isGoingToGoal(delta: number, weight: number, goal: number) {
  if (goal <= 0) return true
  return Math.abs(weight - goal) <= Math.abs(weight - delta - goal)
}

export function WeightBadge({
  label,
  value,
  positive = false,
  neutral = false,
}: {
  label: string
  value: string
  positive?: boolean
  neutral?: boolean
}) {
  const className = neutral
    ? 'border-slate-900 bg-white text-slate-800'
    : positive
      ? 'border-emerald-400/25 bg-emerald-400/10 text-emerald-700'
      : 'border-amber-400/25 bg-amber-400/10 text-amber-700'

  return (
    <span
      className={`rounded-full border px-4 py-2 text-sm font-black ${className}`}
    >
      {label}&nbsp;: {value}
    </span>
  )
}
