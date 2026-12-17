import { lazy } from 'react'
import { useLocation, useParams } from 'react-router-dom'
import type { Workout, WorkoutFormValues } from '../types/workout'

const EditWorkoutPage = lazy(() => import('../pages/EditWorkoutPage'))

const NewWorkoutPage = lazy(() => import('../pages/NewWorkoutPage'))

const WorkoutDetailPage = lazy(() => import('../pages/WorkoutDetailPage'))

export type NewWorkoutRouteProps = {
  workouts: Workout[]
  onSubmit: (values: WorkoutFormValues) => void
  onCancel: () => void
}

export function NewWorkoutRoute({ workouts, onSubmit, onCancel }: NewWorkoutRouteProps) {
  const location = useLocation()
  const initialValues = (
    location.state as { initialValues?: WorkoutFormValues } | null
  )?.initialValues

  return (
    <NewWorkoutPage
      initialValues={initialValues}
      submitLabel={initialValues ? 'Enregistrer la séance' : undefined}
      onSubmit={onSubmit}
      onCancel={onCancel}
      workouts={workouts}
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
