import WorkoutForm from '../components/WorkoutForm'
import Button from '../components/ui/Button'
import type { Workout, WorkoutFormValues } from '../types/workout'

type EditWorkoutPageProps = {
  workout: Workout
  workouts?: Workout[]
  onSubmit: (values: WorkoutFormValues) => void | Promise<void>
  onCancel: () => void
}

export default function EditWorkoutPage({
  workout,
  workouts = [],
  onSubmit,
  onCancel,
}: EditWorkoutPageProps) {
  const initialValues: WorkoutFormValues = {
    title: workout.title,
    category: workout.category,
    date: workout.date,
    duration: workout.duration,
    intensity: workout.intensity,
    feeling: workout.feeling,
    notes: workout.notes,
    improvementIdea: workout.improvementIdea,
    trend: workout.trend,
    details: workout.details,
  }

  return (
    <main className="min-h-screen text-slate-900">
      <section className="mx-auto max-w-5xl px-6 py-10">
        <Button
          variant="secondary"
          size="lg"
          onClick={onCancel}
          className="mb-6"
        >
          ← Retour aux entraînements
        </Button>

        <header className="pop-hero mb-8">
          <p className="pop-eyebrow">
            Modifier une séance
          </p>

          <h1 className="pop-title mt-6">
            Corrigez votre entraînement
          </h1>

          <p className="mt-4 max-w-2xl text-lg leading-8 text-slate-700">
            Mettez à jour la durée, le ressenti, les notes ou l’idée
            d’amélioration.
          </p>
        </header>

        <section className="bg-white rounded-3xl shadow-sm p-5 md:p-6">
          <WorkoutForm
            initialValues={initialValues}
            submitLabel="Modifier la séance"
            onSubmit={onSubmit}
            onCancel={onCancel}
            workouts={workouts.filter((item) => item.id !== workout.id)}
          />
        </section>
      </section>
    </main>
  )
}