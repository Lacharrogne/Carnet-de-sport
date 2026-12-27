import { useNavigate } from 'react-router-dom'

import { useDialogs } from '../context/dialogContext'
import type { Workout } from '../types/workout'
import type { WorkoutTemplate } from '../types/workoutTemplate'
import { countDoneSets, loadLiveSession, saveLiveSession, sessionFromStrengthExercises, type LiveSession } from './liveSession'
import type { StartChoice } from './startChoices'
import { settingsFromTemplate } from './templateAdjust'
import {
  applyToTemplate,
  describeChange,
  findTemplateProgress,
  lastSessionOf,
  markAnswered,
  readAnswered,
} from './templateProgress'

/** Demande avant d'effacer une séance en direct déjà commencée. */
export function useConfirmReplace() {
  const { confirm } = useDialogs()
  return async () => {
    const current = loadLiveSession()
    if (!current || countDoneSets(current) === 0) return true
    return confirm({
      title: 'Remplacer la séance en cours ?',
      message: `« ${current.title} » est déjà commencée en direct. Ses séries cochées seront perdues.`,
      confirmLabel: 'Remplacer',
      cancelLabel: 'Annuler',
      tone: 'danger',
    })
  }
}

/**
 * Lance une séance d'un toucher, sans page intermédiaire. Si la dernière séance
 * avait fait mieux que le modèle et que la question est restée sans réponse,
 * elle est posée ici : le modèle seul décide des charges de départ.
 */
export function useQuickStart({
  workouts,
  templates,
  onUpdateTemplate,
  onStart,
}: {
  workouts: Workout[]
  templates: WorkoutTemplate[]
  onUpdateTemplate: (template: WorkoutTemplate) => Promise<boolean>
  onStart: (session: LiveSession) => void
}) {
  const navigate = useNavigate()
  const { choose } = useDialogs()
  const confirmReplace = useConfirmReplace()

  return async (choice: StartChoice, plannedId?: string) => {
    let template = choice.template
    if (template && (template.category !== 'musculation' || choice.exercises.length === 0)) {
      navigate(plannedId ? `/planning/${plannedId}/start` : `/templates/${template.id}/start`)
      return
    }
    if (!(await confirmReplace())) return
    if (!template) {
      onStart(sessionFromStrengthExercises(choice.title, choice.exercises))
      return
    }

    const last = plannedId ? undefined : lastSessionOf(template, workouts)
    const found = last && !readAnswered().includes(last.id) ? findTemplateProgress(last, workouts, templates) : null
    const sure = found?.template.id === template.id ? found.progress.filter((item) => item.isSure) : []
    if (last && sure.length > 0) {
      const answer = await choose({
        title: 'Tu as progressé la dernière fois',
        message: `${sure.map((item) => `${item.name} : ${item.changes.map((change) => describeChange(item.name, change)).join(', ')}`).join('\n')}\nTu repars avec ces progrès\u00a0?`,
        tone: 'default',
        choices: [
          { value: 'progress', label: 'Oui, et garder dans le modèle' },
          { value: 'template', label: 'Non, garder le modèle tel quel' },
        ],
      })
      if (!answer) return
      markAnswered(last.id)
      if (answer === 'progress') {
        template = applyToTemplate(template, sure)
        // La séance n'attend pas l'enregistrement : la personne est à la salle.
        void onUpdateTemplate(template)
      }
    }

    const { details } = settingsFromTemplate(template, workouts)
    onStart({
      ...sessionFromStrengthExercises(template.payload.title?.trim() || template.name, details.strengthExercises ?? []),
      plannedId,
    })
  }
}

/** Depuis une autre page : la séance est gardée sur l'appareil, puis ouverte. */
export function useOpenLiveSession() {
  const navigate = useNavigate()
  return (session: LiveSession) => {
    saveLiveSession(session)
    navigate('/seance-live')
  }
}
