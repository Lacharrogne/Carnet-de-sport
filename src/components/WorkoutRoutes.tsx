import { TemplateProgressCard } from './templates/TemplateProgressCard'
import { lazy } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { useTitleName } from '../lib/pageTitle'
import { useDialogs } from '../context/dialogContext'
import { todayKey } from '../lib/clock'
import { settingsFromTemplate, valuesFromSettings } from '../lib/templateAdjust'
import type { WorkoutTemplate } from '../types/workoutTemplate'
import { TemplateChips } from './templates/TemplateChips'
import { clearWorkoutDraft, draftDiffers, loadOpenDraft } from './workout-form/workoutFormHelpers'
import type { Workout, WorkoutFormValues } from '../types/workout'

const EditWorkoutPage = lazy(() => import('../pages/EditWorkoutPage'))

const NewWorkoutPage = lazy(() => import('../pages/NewWorkoutPage'))

const WorkoutDetailPage = lazy(() => import('../pages/WorkoutDetailPage'))

export type NewWorkoutRouteProps = {
  templates: WorkoutTemplate[]
  workouts: Workout[]
  onSubmit: (values: WorkoutFormValues, workoutId: string, plannedId?: string) => Promise<boolean>
  onCancel: () => void
}

export function NewWorkoutRoute({ templates, workouts, onSubmit, onCancel }: NewWorkoutRouteProps) {
  const location = useLocation()
  const navigate = useNavigate()
  const { confirm } = useDialogs()
  const { initialValues, templateId, resumeDraft, plannedId } =
    (location.state as {
      initialValues?: WorkoutFormValues
      templateId?: string
      resumeDraft?: boolean
      plannedId?: string
    } | null) ?? {}

  /** Remplit le formulaire avec le modèle, dans l'historique de navigation pour survivre à un rechargement. */
  const applyTemplate = async (template: WorkoutTemplate) => {
    if (draftDiffers(loadOpenDraft(workouts), initialValues)) {
      const replace = await confirm({
        title: 'Remplacer votre saisie\u00a0?',
        message: `Ce que vous avez déjà rempli sera remplacé par le modèle «\u00a0${template.name}\u00a0».`,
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

  // Séance dupliquée, ou saisie reprise : pas de modèle à proposer.
  const canUseTemplate = !resumeDraft && (!initialValues || Boolean(templateId))

  return (
    <NewWorkoutPage
      key={location.key}
      initialValues={initialValues}
      submitLabel={initialValues ? 'Enregistrer la séance' : undefined}
      onSubmit={(values, workoutId) => onSubmit(values, workoutId, plannedId)}
      onCancel={onCancel}
      workouts={workouts}
      resumeDraft={resumeDraft}
      templatePicker={
        canUseTemplate ? (
          <TemplateChips
            templates={templates}
            appliedId={templateId ?? null}
            onApply={(template) => void applyTemplate(template)}
            hint="Le nom, la durée et les exercices se remplissent. Vous ajustez ensuite vos charges."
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
  useTitleName(workout?.title)

  if (!workout) {
    return (
      <main className="min-h-screen text-slate-900">
        <section className="mx-auto max-w-5xl px-6 py-10">
          <button
            type="button"
            onClick={onCancel}
            className="pop-btn pop-btn-secondary mb-6"
          >
            ← Retour aux entraînements
          </button>

          <div className="bg-white text-center rounded-3xl shadow-md p-6 md:p-8">
            <p className="text-5xl">🔎</p>

            <h1 className="pop-title mt-4">
              Séance introuvable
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
  templates: WorkoutTemplate[]
  onUpdateTemplate: (template: WorkoutTemplate) => Promise<boolean>
  onBack: () => void
  onEditWorkout: (workoutId: string) => void
  onDeleteWorkout: (workoutId: string) => void
  onDuplicate: (workout: Workout) => void
  onSaveTemplate: (name: string, workout: Workout) => void
}

export function WorkoutDetailRoute({
  workouts,
  templates,
  onUpdateTemplate,
  onBack,
  onEditWorkout,
  onDeleteWorkout,
  onDuplicate,
  onSaveTemplate,
}: WorkoutDetailRouteProps) {
  const { workoutId } = useParams()
  const justSaved = Boolean((useLocation().state as { justSaved?: boolean } | null)?.justSaved)

  const workout = workouts.find((item) => {
    return item.id === workoutId
  })
  useTitleName(workout?.title)

  if (!workout) {
    return (
      <main className="min-h-screen text-slate-900">
        <section className="mx-auto max-w-5xl px-6 py-10">
          <button
            type="button"
            onClick={onBack}
            className="pop-btn pop-btn-secondary mb-6"
          >
            ← Retour au carnet
          </button>

          <div className="bg-white text-center rounded-3xl shadow-md p-6 md:p-8">
            <p className="text-5xl">🔎</p>

            <h1 className="pop-title mt-4">
              Séance introuvable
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
      justSaved={justSaved}
      templateProgress={
        <TemplateProgressCard
          key={workout.id}
          workout={workout}
          workouts={workouts}
          templates={templates}
          onUpdateTemplate={onUpdateTemplate}
        />
      }
      onBack={onBack}
      onEdit={onEditWorkout}
      onDelete={onDeleteWorkout}
      onDuplicate={onDuplicate}
      onSaveTemplate={onSaveTemplate}
    />
  )
}

/** Convertit une séance existante en valeurs de formulaire (pour dupliquer). */
