import type { ReactNode } from 'react'
import WorkoutForm from '../components/WorkoutForm'
import Button from '../components/ui/Button'
import type { Workout, WorkoutFormValues } from '../types/workout'

type NewWorkoutPageProps = {
  initialValues?: WorkoutFormValues
  submitLabel?: string
  /** `false` si l'enregistrement a échoué : la saisie est alors gardée. */
  onSubmit: (values: WorkoutFormValues, workoutId: string) => Promise<boolean>
  onCancel: () => void
  workouts?: Workout[]
  /** Choix d'un modèle, au-dessus du formulaire. */
  templatePicker?: ReactNode
  /** Reprend le brouillon du téléphone, d'où qu'il vienne. */
  resumeDraft?: boolean
}

export default function NewWorkoutPage({
  initialValues,
  submitLabel = 'Enregistrer la séance',
  onSubmit,
  onCancel,
  workouts,
  templatePicker,
  resumeDraft,
}: NewWorkoutPageProps) {
  return (
    <main className="min-h-screen text-slate-900">
      <section className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-10">
        <Button variant="secondary" size="lg" onClick={onCancel} className="mb-6">
          ← Retour
        </Button>

        <header className="pop-hero mb-6">
          <p className="pop-eyebrow">
            Nouvelle séance
          </p>

          <h1 className="pop-title mt-4 sm:mt-6">
            Ajoutez les détails de votre séance
          </h1>

          <p className="mt-3 max-w-2xl text-base leading-7 text-slate-700 sm:mt-4 sm:text-lg sm:leading-8">
            Le nom et la durée suffisent. Le reste vous aide à suivre vos progrès.
          </p>
        </header>

        <section className="bg-white rounded-3xl shadow-sm p-5 md:p-6">
          {templatePicker ? <div className="mb-6">{templatePicker}</div> : null}
          <WorkoutForm
            initialValues={initialValues}
            submitLabel={submitLabel}
            onSubmit={onSubmit}
            onCancel={onCancel}
            workouts={workouts}
            keepDraft
            resumeDraft={resumeDraft}
          />
        </section>
      </section>
    </main>
  )
}