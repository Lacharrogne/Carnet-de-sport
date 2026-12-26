import { Link } from 'react-router-dom'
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
  isRepeated,
  onEdit,
  onDelete,
  onComplete,
}: {
  plannedWorkout: PlannedWorkout
  isOverdue: boolean
  isEditing: boolean
  /** D'autres séances de la même série suivent. */
  isRepeated: boolean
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
      className={`rounded-2xl border p-4 transition ${
        isEditing
          ? 'border-azur-400/40 bg-azur-400/10'
          : 'border-slate-200 bg-white'
      }`}
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm text-slate-600 first-letter:uppercase">
              {formatDate(plannedWorkout.date)}
            </p>

            {isEditing ? (
              <span className="rounded-full border border-azur-400/20 bg-azur-400/10 px-3 py-1 text-xs font-black text-azur-700">
                En modification
              </span>
            ) : isOverdue ? (
              <span className="rounded-full border border-red-400/20 bg-red-400/10 px-3 py-1 text-xs font-black text-red-700">
                À rattraper
              </span>
            ) : null}

            {isRepeated ? (
              <span className="rounded-full border border-slate-900 bg-white px-3 py-1 text-xs font-black text-slate-700">
                Chaque semaine
              </span>
            ) : null}

            {hasDetails ? (
              <span className="rounded-full border border-azur-400/20 bg-azur-400/10 px-3 py-1 text-xs font-black text-azur-700">
                Détaillée
              </span>
            ) : (
              <span className="rounded-full border border-slate-900 bg-white px-3 py-1 text-xs font-black text-slate-600">
                À détailler
              </span>
            )}
          </div>

          <h4 className="mt-2 break-words text-slate-900 text-xl">
            {plannedWorkout.title}
          </h4>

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
            <div className="mt-4 rounded-2xl border border-azur-400/10 bg-azur-400/5 p-4">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-azur-700">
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
          <Link
            to={`/planning/${plannedWorkout.id}/start`}
            aria-label={`Commencer ${plannedWorkout.title}`}
            className="pop-btn pop-btn-primary pop-btn-sm"
          >
            Commencer
          </Link>

          <button
            type="button"
            aria-label={`Modifier ${plannedWorkout.title}`}
            onClick={onEdit}
            className="pop-btn pop-btn-secondary pop-btn-sm"
          >
            Modifier
          </button>

          <button
            type="button"
            onClick={() => {
              void onComplete()
            }}
            className="pop-btn pop-btn-secondary pop-btn-sm"
          >
            Marquer réalisée
          </button>

          <button
            type="button"
            aria-label={`Supprimer ${plannedWorkout.title}`}
            onClick={() => {
              void onDelete()
            }}
            className="pop-btn pop-btn-danger pop-btn-sm"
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
      <span className="text-slate-500">{label}&nbsp;:</span> {value}
    </span>
  )
}
