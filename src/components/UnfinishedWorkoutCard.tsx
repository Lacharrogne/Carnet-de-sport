import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { useDialogs } from '../context/dialogContext'
import { readUnfinished, type UnfinishedWorkout } from '../lib/unfinishedWorkout'
import { clearWorkoutDraft } from './workout-form/workoutFormHelpers'

function describe({ date, detail }: UnfinishedWorkout) {
  const day = date
    ? new Date(`${date}T00:00:00`).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })
    : ''
  return [day, detail].filter(Boolean).join(' · ')
}

/** Rappelle une séance faite sur ce téléphone et jamais enregistrée. */
export default function UnfinishedWorkoutCard({ workouts }: { workouts: { id: string }[] }) {
  const navigate = useNavigate()
  const { confirm } = useDialogs()
  const [found, setItems] = useState(() => readUnfinished())
  // Déjà dans la liste, même en attente de réseau : il n'y a plus rien à enregistrer.
  const items = found.filter(({ id }) => !id || !workouts.some((workout) => workout.id === id))

  if (items.length === 0) return null

  const resume = ({ kind }: UnfinishedWorkout) => {
    if (kind === 'draft') navigate('/workouts/new', { state: { resumeDraft: true } })
    else navigate(kind === 'live' ? '/seance-live' : '/minuteur')
  }

  const discard = async (item: UnfinishedWorkout) => {
    const ok = await confirm({
      title: 'Supprimer cette saisie\u00a0?',
      message: `«\u00a0${item.title}\u00a0» n’est pas enregistrée dans votre carnet. Elle sera perdue.`,
      confirmLabel: 'Supprimer',
      cancelLabel: 'Annuler',
      tone: 'danger',
    })
    if (!ok) return
    clearWorkoutDraft()
    setItems((current) => current.filter((other) => other.kind !== item.kind))
  }

  return (
    <section className="mb-6 grid grid-cols-1 gap-3" aria-label="Séances à enregistrer">
      {items.map((item) => (
        <div
          key={item.kind}
          className="flex flex-col gap-3 rounded-3xl border border-slate-900 bg-amber-100 p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-5"
        >
          <div className="min-w-0">
            <p className="text-sm font-bold text-slate-700">Séance pas encore enregistrée</p>
            <p className="truncate text-lg font-black text-slate-900">{item.title}</p>
            <p className="text-sm text-slate-700">{describe(item)}</p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-2">
            <button type="button" onClick={() => resume(item)} className="pop-btn pop-btn-primary">
              {item.kind === 'draft' ? 'Relire et enregistrer' : 'Reprendre'}
            </button>
            {item.kind === 'draft' ? (
              <button type="button" onClick={() => void discard(item)} className="pop-btn pop-btn-secondary">
                Supprimer
              </button>
            ) : null}
          </div>
        </div>
      ))}
    </section>
  )
}
