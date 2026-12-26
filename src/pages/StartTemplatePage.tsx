import { useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'

import { AdjustExerciseCard } from '../components/templates/AdjustExerciseCard'
import Button from '../components/ui/Button'
import { DurationSlider } from '../components/workout-form/SessionSliders'
import { SportSpecificFields } from '../components/workout-form/SportSpecificFields'
import type { StrengthExerciseField } from '../components/workout-form/workoutFormHelpers'
import { useDialogs } from '../context/dialogContext'
import { todayKey } from '../lib/clock'
import { countDoneSets, createExercise, loadLiveSession, saveLiveSession, sessionFromStrengthExercises } from '../lib/liveSession'
import { parseDuration } from '../lib/numberInput'
import { settingsChanged, settingsFromTemplate, valuesFromSettings } from '../lib/templateAdjust'
import type { Workout } from '../types/workout'
import type { WorkoutTemplate } from '../types/workoutTemplate'

type StartTemplatePageProps = {
  templates: WorkoutTemplate[]
  workouts: Workout[]
  onUpdateTemplate: (template: WorkoutTemplate) => Promise<boolean>
}

export default function StartTemplatePage({ templates, ...props }: StartTemplatePageProps) {
  const { templateId } = useParams()
  const template = templates.find((item) => item.id === templateId)
  if (!template) return <Navigate to="/templates" replace />
  return <StartSession key={template.id} template={template} {...props} />
}

type StartSessionProps = {
  template: WorkoutTemplate
  workouts: Workout[]
  /** Absent pour une séance prévue : il n'y a pas de modèle à mettre à jour. */
  onUpdateTemplate?: (template: WorkoutTemplate) => Promise<boolean>
  /** Séance du planning à retirer une fois faite. */
  plannedId?: string
}

export function StartSession({ template, workouts, onUpdateTemplate, plannedId }: StartSessionProps) {
  const navigate = useNavigate()
  const { confirm } = useDialogs()
  const [settings, setSettings] = useState(() => settingsFromTemplate(template, workouts))
  const [keep, setKeep] = useState(false)

  const exercises = (settings.details.strengthExercises ?? []).filter((exercise) => exercise.name.trim())
  const isStrength = template.category === 'musculation' && (exercises.length > 0 || Boolean(plannedId))
  const changed = settingsChanged(template, settings)

  const updateExercise = (id: string, field: StrengthExerciseField, value: string) =>
    setSettings((current) => ({
      ...current,
      details: {
        ...current.details,
        strengthExercises: current.details.strengthExercises?.map((exercise) =>
          exercise.id === id ? { ...exercise, [field]: value } : exercise,
        ),
      },
    }))

  /** Met le modèle à jour si demandé, sans retarder la séance. */
  const keepIfAsked = () => {
    if (!keep || !changed || !onUpdateTemplate) return
    void onUpdateTemplate({ ...template, payload: valuesFromSettings(template, settings, '') })
  }

  const openForm = () => {
    keepIfAsked()
    navigate('/workouts/new', {
      state: { initialValues: valuesFromSettings(template, settings, todayKey()), plannedId },
    })
  }

  const openLive = async () => {
    const current = loadLiveSession()
    if (current && countDoneSets(current) > 0) {
      const replace = await confirm({
        title: 'Remplacer la séance en cours ?',
        message: `« ${current.title} » est déjà commencée en direct. Ses séries cochées seront perdues.`,
        confirmLabel: 'Remplacer',
        cancelLabel: 'Annuler',
        tone: 'danger',
      })
      if (!replace) return
    }
    keepIfAsked()
    const values = valuesFromSettings(template, settings, todayKey())
    const session = sessionFromStrengthExercises(values.title, exercises)
    saveLiveSession({
      ...session,
      exercises: session.exercises.length > 0 ? session.exercises : [createExercise()],
      plannedId,
    })
    navigate('/seance-live')
  }

  return (
    <main className="min-h-screen text-slate-900">
      <section className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6 sm:py-10">
        <Button variant="secondary" size="lg" onClick={() => navigate(plannedId ? '/planning' : '/templates')} className="mb-6">
          {plannedId ? '← Retour au planning' : '← Retour aux modèles'}
        </Button>

        <section className="bg-white rounded-3xl shadow-md p-6 md:p-8">
          <p className="pop-eyebrow">Avant de commencer</p>
          <h1 className="pop-title mt-2 break-words">{template.name}</h1>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            {isStrength && exercises.length === 0
              ? 'Aucun exercice préparé : tu les ajouteras pendant la séance.'
              : isStrength
              ? 'Change tes charges si besoin. Sinon, démarre directement.'
              : 'Change la durée ou le programme si besoin. Sinon, continue directement.'}
          </p>
          {template.payload.notes ? (
            <p className="mt-3 whitespace-pre-line rounded-xl bg-azur-50 px-3 py-2 text-sm leading-6 text-slate-700">
              {template.payload.notes}
            </p>
          ) : null}

          {isStrength && exercises.length === 0 ? null : isStrength ? (
            <ol className="mt-5 grid grid-cols-1 gap-3">
              {exercises.map((exercise) => (
                <AdjustExerciseCard
                  key={exercise.id}
                  exercise={exercise}
                  workouts={workouts}
                  onField={(field, value) => updateExercise(exercise.id, field, value)}
                />
              ))}
            </ol>
          ) : (
            <div className="mt-5 grid grid-cols-1 gap-5">
              <DurationSlider
                optional
                value={settings.duration}
                onChange={(duration) => setSettings((current) => ({ ...current, duration }))}
              />
              <SportSpecificFields
                category={template.category}
                details={settings.details}
                minutes={parseDuration(settings.duration)}
                workouts={workouts}
                onChange={(key, value) =>
                  setSettings((current) => ({ ...current, details: { ...current.details, [key]: value } }))
                }
              />
            </div>
          )}

          {changed && onUpdateTemplate ? (
            <label className="mt-5 flex cursor-pointer items-center gap-3 rounded-2xl border border-slate-900 bg-amber-100 px-4 py-3">
              <input
                type="checkbox"
                checked={keep}
                onChange={(event) => setKeep(event.target.checked)}
                className="h-5 w-5 shrink-0 accent-azur-600"
              />
              <span className="text-sm font-bold text-slate-900">
                Garder ces réglages dans le modèle pour les prochaines fois
              </span>
            </label>
          ) : null}

          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {isStrength ? (
              <>
                <Button size="lg" onClick={() => void openLive()}>
                  Démarrer en direct
                </Button>
                <Button size="lg" variant="secondary" onClick={openForm}>
                  Noter la séance faite
                </Button>
              </>
            ) : (
              <Button size="lg" onClick={openForm} className="sm:col-span-2">
                Continuer
              </Button>
            )}
          </div>
        </section>
      </section>
    </main>
  )
}
