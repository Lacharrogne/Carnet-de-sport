import { formatExactDuration } from '../../lib/sliderValues'
import { SPORT_CATEGORIES } from '../../data/sportOptions'
import type { PlannedWorkout } from '../../types/plannedWorkout'
import {
  getPlannedWorkoutDetailItems,
  formatDate,
} from './planningHelpers'

export function PlannedWorkoutCard({
  plannedWorkout,
  isOverdue,
  isEditing,
  onEdit,
  onDelete,
  onComplete,
}: {
  plannedWorkout: PlannedWorkout
  isOverdue: boolean
  isEditing: boolean
  onEdit: () => void
  onDelete: () => void | Promise<void>
  onComplete: () => void | Promise<void>
}) {
  const sportCategory = SPORT_CATEGORIES.find((category) => {
    return category.id === plannedWorkout.category
  })

  const detailItems = getPlannedWorkoutDetailItems(plannedWorkout)
  const hasDetails = detailItems.length > 0

  return (
    <article
      className={`rounded-3xl border p-5 transition ${
        isEditing
          ? 'border-sky-400/40 bg-sky-400/10'
          : 'border-slate-900 bg-white'
      }`}
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm text-slate-600">
              {formatDate(plannedWorkout.date)}
            </p>

            {isEditing ? (
              <span className="rounded-full border border-sky-400/20 bg-sky-400/10 px-3 py-1 text-xs font-black text-sky-700">
                En modification
              </span>
            ) : isOverdue ? (
              <span className="rounded-full border border-red-400/20 bg-red-400/10 px-3 py-1 text-xs font-black text-red-700">
                À rattraper
              </span>
            ) : (
              <span className="rounded-full border border-azur-400/20 bg-azur-400/10 px-3 py-1 text-xs font-black text-azur-700">
                À venir
              </span>
            )}

            {hasDetails ? (
              <span className="rounded-full border border-sky-400/20 bg-sky-400/10 px-3 py-1 text-xs font-black text-sky-700">
                Détaillée
              </span>
            ) : (
              <span className="rounded-full border border-slate-900 bg-white px-3 py-1 text-xs font-black text-slate-600">
                À détailler
              </span>
            )}
          </div>

          <h3 className="mt-2 break-words text-2xl font-black text-slate-900">
            {plannedWorkout.title}
          </h3>

          <div className="mt-4 flex flex-wrap gap-2">
            <span className="rounded-full bg-azur-50 px-3 py-1 text-sm text-slate-900">
              {sportCategory?.emoji ?? '🏃'} {sportCategory?.label ?? 'Sport'}
            </span>

            <span className="rounded-full bg-azur-50 px-3 py-1 text-sm text-slate-900">
              {formatExactDuration(plannedWorkout.duration)}
            </span>
          </div>

          {plannedWorkout.objective ? (
            <div className="mt-4 rounded-2xl border border-azur-400/10 bg-azur-400/5 p-4">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-azur-700">
                Objectif
              </p>

              <p className="mt-2 text-sm leading-6 text-slate-700">
                {plannedWorkout.objective}
              </p>
            </div>
          ) : null}

          {hasDetails ? (
            <div className="mt-4 rounded-2xl border border-sky-400/10 bg-sky-400/5 p-4">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-sky-700">
                Détails préparés
              </p>

              <div className="mt-3 flex flex-wrap gap-2">
                {detailItems.map((item, index) => (
                  <DetailPill
                    key={`${item.label}-${index}`}
                    label={item.label}
                    value={item.value}
                  />
                ))}
              </div>
            </div>
          ) : null}
        </div>

        <div className="flex flex-wrap gap-2 sm:flex-col">
          <button
            type="button"
            onClick={onEdit}
            className="rounded-full border border-sky-400/20 bg-sky-400/10 px-4 py-2 text-sm font-black text-sky-700 transition hover:bg-sky-400/20"
          >
            Modifier
          </button>

          <button
            type="button"
            onClick={() => {
              void onComplete()
            }}
            className="rounded-full bg-azur-400 px-4 py-2 text-sm font-black text-white transition hover:bg-azur-400"
          >
            Marquer réalisée
          </button>

          <button
            type="button"
            onClick={() => {
              void onDelete()
            }}
            className="rounded-full border border-red-400/20 bg-red-400/10 px-4 py-2 text-sm font-black text-red-700 transition hover:bg-red-400/20"
          >
            Supprimer
          </button>
        </div>
      </div>
    </article>
  )
}

export function DetailPill({ label, value }: { label: string; value: string }) {
  return (
    <span className="rounded-full border border-slate-900 bg-white px-3 py-1.5 text-xs font-bold text-slate-800">
      <span className="text-slate-500">{label} :</span> {value}
    </span>
  )
}
