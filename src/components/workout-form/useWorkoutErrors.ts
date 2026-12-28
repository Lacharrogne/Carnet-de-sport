import { useId, useRef, useState } from 'react'
import { flushSync } from 'react-dom'

import { getTodayDateKey } from '../../lib/dateKeys'
import { goToField } from '../../lib/fieldErrors'
import { findWorkoutErrors, firstWorkoutError, type FormKind, type WorkoutErrors } from '../../lib/workoutChecks'
import type { PopSliderHandle } from '../ui/PopSlider'

type Values = { title: string; date: string; duration: string; kind: FormKind }

/** Erreurs du nom, de la date et de la durée : commun à la séance, au modèle et au planning. */
export function useWorkoutErrors(values: Values) {
  const formId = useId()
  const titleRef = useRef<HTMLInputElement>(null)
  const dateRef = useRef<HTMLInputElement>(null)
  const durationRef = useRef<PopSliderHandle>(null)
  // Rien n'est signalé avant un premier envoi ; ensuite, un message part dès que son champ est bon.
  const [shown, setShown] = useState(false)
  const find = () => findWorkoutErrors({ ...values, today: getTodayDateKey() })
  const errors: WorkoutErrors = shown ? find() : {}

  return {
    errors,
    titleRef,
    dateRef,
    durationRef,
    ids: { title: `${formId}-title`, date: `${formId}-date`, duration: `${formId}-duration` },
    hide: () => setShown(false),
    /** Montre toutes les erreurs et va à la première. `false` : l'envoi doit s'arrêter. */
    check: () => {
      const field = firstWorkoutError(find())
      if (!field) return true
      flushSync(() => setShown(true))
      goToField(`${formId}-${field}`, () => {
        if (field === 'duration') durationRef.current?.edit()
        else (field === 'title' ? titleRef : dateRef).current?.focus({ preventScroll: true })
      })
      return false
    },
  }
}
