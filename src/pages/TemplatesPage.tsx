import { formatExactDuration } from '../lib/sliderValues'
import { useState } from 'react'

import WorkoutForm from '../components/WorkoutForm'
import Button from '../components/ui/Button'
import { useDialogs } from '../context/dialogContext'
import { SPORT_CATEGORIES } from '../data/sportOptions'
import { displayLoad } from '../lib/assistance'
import type { Workout, WorkoutFormValues } from '../types/workout'
import type { WorkoutTemplate } from '../types/workoutTemplate'
import { frenchDecimals } from '../lib/numberInput'

type TemplatesPageProps = {
  templates: WorkoutTemplate[]
  workouts: Workout[]
  onBack: () => void
  onCreateWorkoutClick: () => void
  onStartFromTemplate: (templateId: string) => void
  onEditTemplate: (templateId: string) => void
  onSaveTemplate: (name: string, values: WorkoutFormValues) => Promise<boolean>
  onDeleteTemplate: (templateId: string) => void
}

export default function TemplatesPage({
  templates,
  workouts,
  onBack,
  onCreateWorkoutClick,
  onStartFromTemplate,
  onEditTemplate,
  onSaveTemplate,
  onDeleteTemplate,
}: TemplatesPageProps) {
  const [isCreating, setIsCreating] = useState(false)

  const handleSubmit = async (values: WorkoutFormValues) => {
    const saved = await onSaveTemplate(values.title, values)
    if (saved) setIsCreating(false)
  }

  return (
    <main className="min-h-screen overflow-x-hidden text-slate-900">
      <section className="mx-auto w-full max-w-[1380px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <Button
          variant="secondary"
          size="lg"
          onClick={onBack}
          className="mb-6"
        >
          ← Retour au dashboard
        </Button>

        <header className="relative overflow-hidden rounded-[2rem] border border-azur-400/15 bg-azur-100 p-5 shadow-2xl sm:p-7 lg:p-8">
          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.24em] text-azur-700">
                Programmes & modèles
              </p>

              <h1 className="mt-4 text-3xl font-black leading-tight tracking-tight text-slate-900 sm:text-4xl lg:text-5xl">
                Tes séances toutes prêtes.
              </h1>

              <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-700 sm:text-base">
                Crée des modèles réutilisables (PUSH, PULL, footing…), puis
                démarre une séance en ajustant tes charges, ou planifie-la.
                Tu peux aussi enregistrer n’importe quelle séance comme modèle
                depuis son détail.
              </p>
            </div>

            {!isCreating ? (
              <Button
                size="lg"
                onClick={() => setIsCreating(true)}
                className="shrink-0"
              >
                + Créer un modèle
              </Button>
            ) : null}
          </div>
        </header>

        {isCreating ? (
          <section className="mt-6 rounded-[2rem] border border-slate-900 bg-white p-4 shadow-2xl sm:p-8">
            <div className="mb-6">
              <p className="text-xs font-black uppercase tracking-[0.24em] text-azur-700">
                Nouveau modèle
              </p>

              <h2 className="mt-2 text-2xl font-black text-slate-900 sm:text-3xl">
                Décris le modèle.
              </h2>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600">
                Juste le nom, le sport et tes exercices. La date, l’effort et
                le ressenti se notent le jour où tu fais la séance.
              </p>
            </div>

            <WorkoutForm
              mode="template"
              submitLabel="Enregistrer le modèle"
              workouts={workouts}
              onSubmit={(values) => void handleSubmit(values)}
              onCancel={() => setIsCreating(false)}
            />
          </section>
        ) : templates.length === 0 ? (
          <section className="mt-6 rounded-[2rem] border border-dashed border-slate-900 bg-white p-10 text-center">
            <p className="text-5xl">📋</p>

            <h2 className="mt-4 text-2xl font-black text-slate-900">
              Aucun modèle pour l’instant.
            </h2>

            <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-slate-600">
              Crée ton premier modèle de séance pour gagner du temps à chaque
              entraînement.
            </p>

            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Button size="lg" onClick={() => setIsCreating(true)}>
                + Créer un modèle
              </Button>

              <Button
                variant="secondary"
                size="lg"
                onClick={onCreateWorkoutClick}
              >
                Ajouter une séance
              </Button>
            </div>
          </section>
        ) : (
          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
            {templates.map((template) => (
              <TemplateCard
                key={template.id}
                template={template}
                onStart={() => onStartFromTemplate(template.id)}
                onEdit={() => onEditTemplate(template.id)}
                onDelete={() => onDeleteTemplate(template.id)}
              />
            ))}
          </div>
        )}
      </section>
    </main>
  )
}

function TemplateCard({
  template,
  onStart,
  onEdit,
  onDelete,
}: {
  template: WorkoutTemplate
  onStart: () => void
  onEdit: () => void
  onDelete: () => void
}) {
  const { confirm } = useDialogs()
  const category = SPORT_CATEGORIES.find((item) => item.id === template.category)
  const payload = template.payload
  const exercises = payload.details?.strengthExercises ?? []

  const meta: string[] = []
  if (payload.duration > 0) {
    meta.push(formatExactDuration(payload.duration))
  }

  if (exercises.length > 0) {
    meta.push(`${exercises.length} exercice${exercises.length > 1 ? 's' : ''}`)
  }

  if (payload.details?.distance) {
    meta.push(`${frenchDecimals(payload.details.distance)} km`)
  }

  const handleDelete = async () => {
    const confirmed = await confirm({
      title: 'Supprimer le modèle',
      message: `Tu veux vraiment supprimer le modèle « ${template.name} » ?`,
      confirmLabel: 'Supprimer',
      tone: 'danger',
    })

    if (confirmed) {
      onDelete()
    }
  }

  return (
    <article className="flex h-full flex-col rounded-[2rem] border border-slate-900 bg-white p-5 shadow-2xl transition hover:-translate-y-1 hover:border-azur-400/25 hover:bg-azur-50">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-black uppercase tracking-[0.16em] text-azur-700">
            {category?.label ?? 'Autre'}
          </p>

          <h3 className="mt-2 line-clamp-2 break-words text-xl font-black leading-tight text-slate-900">
            {template.name}
          </h3>
        </div>

        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-slate-900 bg-azur-50 text-2xl">
          {category?.emoji ?? '🏅'}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {meta.map((item) => (
          <span
            key={item}
            className="rounded-full border border-slate-900 bg-azur-50 px-3 py-1.5 text-xs font-black text-slate-900"
          >
            {item}
          </span>
        ))}
      </div>

      {exercises.length > 0 ? (
        <ul className="mt-4 space-y-1.5">
          {exercises.slice(0, 4).map((exercise, index) => (
            <li
              key={`${exercise.id}-${index}`}
              className="flex items-center justify-between gap-3 text-sm text-slate-700"
            >
              <span className="truncate font-bold">
                {exercise.name || 'Exercice'}
              </span>
              <span className="shrink-0 text-slate-500">
                {[
                  [exercise.sets, exercise.reps].filter(Boolean).join(' × '),
                  exercise.weight.trim() ? displayLoad(exercise) : '',
                ]
                  .filter(Boolean)
                  .join(' · ')}
              </span>
            </li>
          ))}
          {exercises.length > 4 ? (
            <li className="text-xs font-bold text-slate-500">
              + {exercises.length - 4} autre
              {exercises.length - 4 > 1 ? 's' : ''}…
            </li>
          ) : null}
        </ul>
      ) : payload.notes ? (
        <p className="mt-4 line-clamp-3 text-sm leading-6 text-slate-700">
          {payload.notes}
        </p>
      ) : null}

      <div className="mt-auto flex items-center gap-2 pt-5">
        <Button onClick={onStart} className="flex-1">
          Démarrer
        </Button>

        <Button variant="secondary" onClick={onEdit}>
          Modifier
        </Button>

        <button
          type="button"
          onClick={handleDelete}
          className="flex h-11 w-11 items-center justify-center rounded-full border border-red-400/20 bg-red-400/10 text-sm font-black text-red-700 transition hover:bg-red-400/20"
          aria-label="Supprimer le modèle"
          title="Supprimer"
        >
          ✕
        </button>
      </div>
    </article>
  )
}
