import type { ReactNode } from 'react'

import Button from '../components/ui/Button'
import { useDialogs } from '../context/dialogContext'
import { SPORT_CATEGORIES } from '../data/sportOptions'
import { useWorkoutWithLoads } from '../context/bodyWeightContext'
import { formatExactDuration } from '../lib/sliderValues'
import type { Workout } from '../types/workout'
import { trendConfig, getOtherDetailsItems } from '../components/workout-detail/workoutDetailHelpers'
import { Badge, TextPanel, EmptyPanel } from '../components/workout-detail/DetailPanels'
import { StrengthExercisesSection } from '../components/workout-detail/StrengthExercisesSection'
import { OtherDetailsSection } from '../components/workout-detail/OtherDetailsSection'
import { PerformanceSummaryPanel } from '../components/workout-detail/PerformanceSummaryPanel'
import { WorkoutAnalysisSection } from '../components/workout-detail/WorkoutAnalysisSection'

type WorkoutDetailPageProps = {
  workout: Workout
  /** On arrive d'une séance en direct ou d'un minuteur qui vient d'être enregistré. */
  justSaved?: boolean
  /** Proposition de garder les progrès dans le modèle. */
  templateProgress?: ReactNode
  onBack: () => void
  onEdit: (workoutId: string) => void
  onDelete?: (workoutId: string) => void
  onDuplicate?: (workout: Workout) => void
  onSaveTemplate?: (name: string, workout: Workout) => void
}

export default function WorkoutDetailPage({
  workout,
  justSaved = false,
  templateProgress,
  onBack,
  onEdit,
  onDelete,
  onDuplicate,
  onSaveTemplate,
}: WorkoutDetailPageProps) {
  const { prompt } = useDialogs()

  const handleSaveTemplate = async () => {
    if (!onSaveTemplate) {
      return
    }

    const name = await prompt({
      title: 'Enregistrer comme modèle',
      message: 'Donnez un nom à ce modèle de séance pour le réutiliser plus tard.',
      defaultValue: workout.title,
      placeholder: 'Ex\u00a0: Push, Jambes, Sortie longue…',
      confirmLabel: 'Créer le modèle',
    })

    if (name && name.trim()) {
      onSaveTemplate(name.trim(), workout)
    }
  }

  const category = SPORT_CATEGORIES.find((item) => {
    return item.id === workout.category
  })

  const trend = trendConfig[workout.trend] ?? trendConfig.stable
  const strengthExercises = workout.details?.strengthExercises ?? []
  // Charge réelle (poids du corps compris) pour les calculs ; l'affichage garde la saisie.
  const loadedExercises = useWorkoutWithLoads(workout).details?.strengthExercises ?? strengthExercises
  const otherDetails = getOtherDetailsItems(workout)

  const formattedDate = new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(new Date(`${workout.date}T00:00:00`))

  return (
    <main className="min-h-screen overflow-x-hidden text-slate-900">
      <section className="mx-auto w-full max-w-6xl px-4 py-6 md:px-8">
        {justSaved ? (
          <div
            role="status"
            className="mb-6 flex flex-col gap-3 rounded-2xl border border-slate-900 bg-lime-100 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
          >
            <p className="text-sm leading-6 text-slate-800">
              <strong className="font-black text-slate-900">Séance enregistrée.</strong> Vous pouvez ajuster la durée,
              l’intensité et votre ressenti.
            </p>
            <button
              type="button"
              onClick={() => onEdit(workout.id)}
              className="pop-btn pop-btn-secondary shrink-0 self-start sm:self-auto"
            >
              Ajuster
            </button>
          </div>
        ) : null}

        {templateProgress}

        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <Button variant="secondary" size="lg" onClick={onBack}>
            ← Retour au carnet
          </Button>

          <div className="flex flex-wrap gap-3">
            {onDuplicate ? (
              <button
                type="button"
                onClick={() => onDuplicate(workout)}
                className="pop-btn pop-btn-secondary"
              >
                ⧉ Dupliquer
              </button>
            ) : null}

            {onSaveTemplate ? (
              <button
                type="button"
                onClick={handleSaveTemplate}
                className="pop-btn pop-btn-secondary"
              >
                ★ Enregistrer comme modèle
              </button>
            ) : null}

            <button
              type="button"
              onClick={() => onEdit(workout.id)}
              className="pop-btn pop-btn-secondary"
            >
              ✎ Modifier
            </button>

            {onDelete ? (
              <button
                type="button"
                onClick={() => onDelete(workout.id)}
                className="pop-btn pop-btn-danger"
              >
                ✕ Supprimer
              </button>
            ) : null}
          </div>
        </div>

        <section className="pop-hero">
          <div className="relative grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_380px] xl:items-start">
            <div>
              <div className="flex flex-wrap items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-azur-50 text-3xl sm:h-20 sm:w-20 sm:text-4xl ring-1 ring-slate-900">
                  {category?.emoji ?? '🏅'}
                </div>

                <div className="min-w-0">
                  <p className="pop-eyebrow">
                    Séance réalisée
                  </p>

                  <h1 className="pop-title mt-2">
                    {workout.title}
                  </h1>

                  <p className="mt-2 first-letter:uppercase text-sm leading-6 text-slate-600 sm:text-base">
                    {formattedDate}
                  </p>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-2">
                <Badge>{category?.label ?? 'Autre'}</Badge>
                <Badge>{formatExactDuration(workout.duration)}</Badge>
                <Badge>Intensité {workout.intensity}</Badge>
                <Badge>Ressenti {workout.feeling}</Badge>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4">
              <TextPanel
                title="Notes"
                emptyText="Aucune note ajoutée pour cette séance."
              >
                {workout.notes}
              </TextPanel>

              <TextPanel
                title="À améliorer"
                variant="azur"
                emptyText="Aucune idée d'amélioration ajoutée."
              >
                {workout.improvementIdea}
              </TextPanel>
            </div>
          </div>
        </section>

        <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
          <div className="space-y-6">
            {strengthExercises.length > 0 ? (
              <StrengthExercisesSection exercises={strengthExercises} loadedExercises={loadedExercises} />
            ) : null}

            {otherDetails.length > 0 ? (
              <OtherDetailsSection items={otherDetails} />
            ) : null}

            {strengthExercises.length === 0 && otherDetails.length === 0 ? (
              <EmptyPanel
                icon="📝"
                title="Aucun détail complémentaire"
                text="Cette séance contient seulement les informations principales."
              />
            ) : null}
          </div>

          <aside className="space-y-5 xl:sticky xl:top-24 xl:self-start">
            <PerformanceSummaryPanel
              workout={workout}
              exercises={loadedExercises}
              trend={trend}
            />
          </aside>
        </div>

        <WorkoutAnalysisSection
          workout={workout}
          exercises={loadedExercises}
        />
      </section>
    </main>
  )
}
