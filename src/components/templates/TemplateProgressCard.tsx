import { useState } from 'react'

import {
  applyToTemplate,
  describeChange,
  findTemplateProgress,
  markAnswered,
  readAnswered,
} from '../../lib/templateProgress'
import type { Workout } from '../../types/workout'
import type { WorkoutTemplate } from '../../types/workoutTemplate'

/** Après la séance : garder ses progrès dans le modèle, et seulement eux. */
export function TemplateProgressCard({
  workout,
  workouts,
  templates,
  onUpdateTemplate,
}: {
  workout: Workout
  workouts: Workout[]
  templates: WorkoutTemplate[]
  onUpdateTemplate: (template: WorkoutTemplate) => Promise<boolean>
}) {
  const [isAnswered, setIsAnswered] = useState(() => readAnswered().includes(workout.id))
  const [savedName, setSavedName] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  // Seuls les choix changés à la main sont gardés : le reste suit la proposition.
  const [toggled, setToggled] = useState<Record<string, boolean>>({})

  if (savedName) {
    return (
      <p role="status" className="mb-6 rounded-2xl border border-slate-900 bg-lime-100 px-4 py-3 text-sm font-bold text-slate-900">
        Modèle «&nbsp;{savedName}&nbsp;» mis à jour.
      </p>
    )
  }

  const found = isAnswered ? null : findTemplateProgress(workout, workouts, templates)
  if (!found) return null

  const { template, progress, added } = found
  const isKept = (id: string, byDefault: boolean) => toggled[id] ?? byDefault
  const keptProgress = progress.filter((item) => isKept(item.id, item.isSure))
  const keptAdded = added.filter((item) => isKept(`+${item.id}`, false))
  const count = keptProgress.length + keptAdded.length

  const answer = () => {
    markAnswered(workout.id)
    setIsAnswered(true)
  }

  const save = async () => {
    setIsSaving(true)
    const isSaved = await onUpdateTemplate(applyToTemplate(template, keptProgress, keptAdded))
    setIsSaving(false)
    if (!isSaved) return
    answer()
    setSavedName(template.name)
  }

  const line = (id: string, byDefault: boolean, name: string, detail: string) => (
    <li key={id}>
      <label className="flex min-h-12 cursor-pointer items-center gap-3 rounded-2xl border border-slate-900 bg-white px-3 py-2">
        <input
          type="checkbox"
          checked={isKept(id, byDefault)}
          onChange={(event) => setToggled((current) => ({ ...current, [id]: event.target.checked }))}
          className="h-5 w-5 shrink-0 accent-azur-600"
        />
        <span className="min-w-0 flex-1">
          <span className="block break-words font-black text-slate-900">{name}</span>
          <span className="block text-sm font-semibold text-slate-700">{detail}</span>
        </span>
      </label>
    </li>
  )

  return (
    <section className="mb-6 rounded-3xl border border-slate-900 bg-amber-100 p-5 shadow-sm md:p-6" aria-labelledby="template-progress-title">
      <h2 id="template-progress-title" className="text-xl text-slate-900 sm:text-2xl">
        {progress.length > 0 ? 'Garder vos progrès dans le modèle\u00a0?' : 'Compléter le modèle\u00a0?'}
      </h2>
      <p className="mt-1 text-sm leading-6 text-slate-700">
        Modèle «&nbsp;{template.name}&nbsp;». Ce que vous avez baissé ou sauté aujourd’hui n’y change rien.
      </p>

      {progress.length > 0 ? (
        <ul className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {progress.map((item) =>
            line(
              item.id,
              item.isSure,
              item.name,
              `${item.changes.map((change) => describeChange(item.name, change)).join(' · ')}${
                item.isSure ? '' : ' (pas sur toutes vos séries)'
              }`,
            ),
          )}
        </ul>
      ) : null}

      {added.length > 0 ? (
        <>
          <h3 className="mt-4 text-base text-slate-900">Ajoutés pendant la séance</h3>
          <ul className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
            {added.map((item) =>
              line(
                `+${item.id}`,
                false,
                item.name,
                [`${item.sets || '?'} × ${item.reps || '?'}`, item.weight.trim() ? describeChange(item.name, { field: 'weight', from: '', to: item.weight }) : '']
                  .filter(Boolean)
                  .join(' · '),
              ),
            )}
          </ul>
        </>
      ) : null}

      <div className="mt-5 flex flex-col gap-3 sm:flex-row">
        <button type="button" onClick={() => void save()} disabled={isSaving || count === 0} className="pop-btn pop-btn-primary">
          {isSaving ? 'Enregistrement…' : 'Mettre à jour le modèle'}
        </button>
        <button type="button" onClick={answer} disabled={isSaving} className="pop-btn pop-btn-secondary">
          Laisser le modèle tel quel
        </button>
      </div>
    </section>
  )
}
