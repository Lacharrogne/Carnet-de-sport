import type { ReactNode } from 'react'
import WorkoutForm from '../components/WorkoutForm'
import Button from '../components/ui/Button'
import type { Workout, WorkoutFormValues } from '../types/workout'

type NewWorkoutPageProps = {
  initialValues?: WorkoutFormValues
  submitLabel?: string
  onSubmit: (values: WorkoutFormValues) => void
  onCancel: () => void
  workouts?: Workout[]
  /** Choix d'un modèle, au-dessus du formulaire. */
  templatePicker?: ReactNode
}

export default function NewWorkoutPage({
  initialValues,
  submitLabel = 'Enregistrer la séance',
  onSubmit,
  onCancel,
  workouts,
  templatePicker,
}: NewWorkoutPageProps) {
  return (
    <main className="min-h-screen text-slate-900">
      <section className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-10">
        <Button variant="secondary" size="lg" onClick={onCancel} className="mb-6">
          ← Retour
        </Button>

        <header className="mb-6 rounded-[2rem] border border-slate-900 bg-white p-5 shadow-2xl sm:mb-8 sm:p-8">
          <p className="inline-flex rounded-full border border-azur-400/30 bg-azur-400/10 px-4 py-2 text-sm font-bold text-azur-700">
            Nouvelle séance
          </p>

          <h1 className="mt-4 text-3xl font-black tracking-tight sm:mt-6 sm:text-5xl">
            Ajoute les détails de ta séance.
          </h1>

          <p className="mt-3 max-w-2xl text-base leading-7 text-slate-700 sm:mt-4 sm:text-lg sm:leading-8">
            Le nom et la durée suffisent. Le reste t’aide à suivre tes progrès.
          </p>
        </header>

        <section className="rounded-[2rem] border border-slate-900 bg-white p-4 sm:p-6">
          {templatePicker ? <div className="mb-6">{templatePicker}</div> : null}
          <WorkoutForm
            initialValues={initialValues}
            submitLabel={submitLabel}
            onSubmit={onSubmit}
            onCancel={onCancel}
            workouts={workouts}
            keepDraft
          />
        </section>
      </section>
    </main>
  )
}