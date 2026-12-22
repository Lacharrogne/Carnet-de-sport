import { lazy } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { useDialogs } from '../context/dialogContext'
import { todayKey } from '../lib/clock'
import { settingsFromTemplate, valuesFromSettings } from '../lib/templateAdjust'
import type { WorkoutTemplate } from '../types/workoutTemplate'
import { TemplateChips } from './templates/TemplateChips'
import { clearWorkoutDraft, draftDiffers, loadWorkoutDraft } from './workout-form/workoutFormHelpers'
import type { Workout, WorkoutFormValues } from '../types/workout'

const EditWorkoutPage = lazy(() => import('../pages/EditWorkoutPage'))

const NewWorkoutPage = lazy(() => import('../pages/NewWorkoutPage'))

const WorkoutDetailPage = lazy(() => import('../pages/WorkoutDetailPage'))

export type NewWorkoutRouteProps = {
  templates: WorkoutTemplate[]
  workouts: Workout[]
  onSubmit: (values: WorkoutFormValues) => void
  onCancel: () => void
}

export function NewWorkoutRoute({ templates, workouts, onSubmit, onCancel }: NewWorkoutRouteProps) {
  const location = useLocation()
  const navigate = useNavigate()
  const { confirm } = useDialogs()
  const { initialValues, templateId } =
    (location.state as { initialValues?: WorkoutFormValues; templateId?: string } | null) ?? {}

  /** Remplit le formulaire avec le modèle, dans l'historique de navigation pour survivre à un rechargement. */
  const applyTemplate = async (template: WorkoutTemplate) => {
    if (draftDiffers(loadWorkoutDraft(), initialValues)) {
      const replace = await confirm({
        title: 'Remplacer ta saisie ?',
        message: `Ce que tu as déjà rempli sera remplacé par le modèle « ${template.name} ».`,
        confirmLabel: 'Remplacer',
        cancelLabel: 'Annuler',
      })
      if (!replace) return
    }
    clearWorkoutDraft()
    navigate('/workouts/new', {
      replace: true,
      preventScrollReset: true,
      state: {
        templateId: template.id,
        initialValues: valuesFromSettings(template, settingsFromTemplate(template, workouts), todayKey()),
      },
    })
  }

  // Séance déjà faite en direct, prévue ou dupliquée : pas de modèle à proposer.
  const canUseTemplate = !initialValues || Boolean(templateId)

  return (
    <NewWorkoutPage
      key={location.key}
      initialValues={initialValues}
      submitLabel={initialValues ? 'Enregistrer la séance' : undefined}
      onSubmit={onSubmit}
      onCancel={onCancel}
      workouts={workouts}
      templatePicker={
        canUseTemplate ? (
          <TemplateChips
            templates={templates}
            appliedId={templateId ?? null}
            onApply={(template) => void applyTemplate(template)}
            hint="Le nom, la durée et les exercices se remplissent. Tu ajustes ensuite tes charges."
          />
        ) : null
      }
    />
  )
}

export type EditWorkoutRouteProps = {
  workouts: Workout[]
  onSubmit: (workoutId: string, values: WorkoutFormValues) => Promise<void>
  onCancel: () => void
}

export function EditWorkoutRoute({
  workouts,
  onSubmit,
  onCancel,
}: EditWorkoutRouteProps) {
  const { workoutId } = useParams()

  const workout = workouts.find((item) => {
    return item.id === workoutId
  })

  if (!workout) {
    return (
      <main className="min-h-screen text-slate-900">
        <section className="mx-auto max-w-5xl px-6 py-10">
          <button
            type="button"
            onClick={onCancel}
            className="mb-6 rounded-full border border-slate-900 bg-white px-5 py-3 text-sm font-bold text-slate-800 transition hover:bg-azur-50"
          >
            ← Retour aux entraînements
          </button>

          <div className="rounded-[2rem] border border-slate-900 bg-white p-8 text-center">
            <p className="text-5xl">🔎</p>

            <h1 className="mt-4 text-3xl font-black">
              Séance introuvable.
            </h1>

            <p className="mt-2 text-slate-600">
              Cette séance a peut-être été supprimée.
            </p>
          </div>
        </section>
      </main>
    )
  }

  return (
    <EditWorkoutPage
      workout={workout}
      workouts={workouts}
      onSubmit={(values) => {
        void onSubmit(workout.id, values)
      }}
      onCancel={onCancel}
    />
  )
}

export type WorkoutDetailRouteProps = {
  workouts: Workout[]
  onBack: () => void
  onEditWorkout: (workoutId: string) => void
  onDeleteWorkout: (workoutId: string) => void
  onDuplicate: (workout: Workout) => void
  onSaveTemplate: (name: string, workout: Workout) => void
}

export function WorkoutDetailRoute({
  workouts,
  onBack,
  onEditWorkout,
  onDeleteWorkout,
  onDuplicate,
  onSaveTemplate,
}: WorkoutDetailRouteProps) {
  const { workoutId } = useParams()

  const workout = workouts.find((item) => {
    return item.id === workoutId
  })

  if (!workout) {
    return (
      <main className="min-h-screen text-slate-900">
        <section className="mx-auto max-w-5xl px-6 py-10">
          <button
            type="button"
            onClick={onBack}
            className="mb-6 rounded-full border border-slate-900 bg-white px-5 py-3 text-sm font-bold text-slate-800 transition hover:bg-azur-50"
          >
            ← Retour au carnet
          </button>

          <div className="rounded-[2rem] border border-slate-900 bg-white p-8 text-center">
            <p className="text-5xl">🔎</p>

            <h1 className="mt-4 text-3xl font-black">
              Séance introuvable.
            </h1>

            <p className="mt-2 text-slate-600">
              Cette séance a peut-être été supprimée.
            </p>
          </div>
        </section>
      </main>
    )
  }

  return (
    <WorkoutDetailPage
      workout={workout}
      onBack={onBack}
      onEdit={onEditWorkout}
      onDelete={onDeleteWorkout}
      onDuplicate={onDuplicate}
      onSaveTemplate={onSaveTemplate}
    />
  )
}

/** Convertit une séance existante en valeurs de formulaire (pour dupliquer). */
