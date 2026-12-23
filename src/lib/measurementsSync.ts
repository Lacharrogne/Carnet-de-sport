import { supabase } from '../services/supabaseClient'
import {
  MEASUREMENTS_CHANGE_EVENT,
  readMeasurements,
  replaceLocalMeasurements,
} from '../services/measurementsStorage'
import {
  deleteMeasurement,
  fetchMeasurements,
  upsertMeasurement,
} from '../services/bodyMeasurementsService'
import { createAccountSync } from './accountSync'
import { applyMeasurementOp, diffMeasurements } from './measurementsDiff'
import { onReturn } from './onReturn'

/**
 * Synchronise les mensurations avec le compte. L'écran écrit sur l'appareil ;
 * `accountSync` envoie les différences, date par date, et garde ce qui n'a pas
 * pu partir, même si l'appli est fermée entre-temps.
 *
 * Module initialisé au chargement (importé par `main.tsx`).
 */
const sync = createAccountSync({
  storageKey: 'cs-measurements-synced',
  read: readMeasurements,
  write: replaceLocalMeasurements,
  fetch: fetchMeasurements,
  send: (userId, op) =>
    op.type === 'set' ? upsertMeasurement(userId, op.entry) : deleteMeasurement(userId, op.date),
  diff: diffMeasurements,
  apply: applyMeasurementOp,
  merge: (base, local, remote) => diffMeasurements(base, local).reduce(applyMeasurementOp, remote),
  isEmpty: (entries) => entries.length === 0,
})

if (typeof window !== 'undefined') {
  window.addEventListener(MEASUREMENTS_CHANGE_EVENT, () => void sync.localChanged())
  onReturn((isIdle) => void sync.refresh(isIdle))
  // Réseau revenu : on envoie ce qui attendait, sans toucher à l'écran.
  window.addEventListener('online', () => void sync.refresh(() => false))

  supabase.auth.onAuthStateChange((_event, session) => {
    void sync.setUser(session?.user?.id ?? null)
  })
}
