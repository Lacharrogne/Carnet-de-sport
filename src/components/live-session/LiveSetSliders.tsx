import type { LiveSet } from '../../lib/liveSession'
import { PopSlider } from '../ui/PopSlider'
import { formatAssistance, isAssisted, loadZone } from '../../lib/assistance'
import { useLoadRange } from '../../lib/loadRange'
import { firstNumberIn, frenchNumber, LONG_RANGE_CURVE, repsZone } from '../../lib/sliderValues'

type LiveSetSlidersProps = {
  set: LiveSet
  setNumber: number
  /** Ce qui a été fait la dernière fois (reps, charge), pour le repère jaune. */
  lastReps: number | null
  lastWeight: number | null
  /** Dernière charge notée, même plus ancienne : départ du curseur tant que rien n'est réglé. */
  knownWeight: number | null
  exerciseName: string
  onChange: (patch: Partial<LiveSet>) => void
  onValidate: () => void
}

/**
 * Curseurs de la série en cours. Charge à 0 = poids du corps : on écrit « 0 »,
 * que le résumé de fin de séance lit comme « sans charge ».
 */
export function LiveSetSliders({ set, setNumber, lastReps, lastWeight, knownWeight, exerciseName, onChange, onValidate }: LiveSetSlidersProps) {
  const weightValue = firstNumberIn(set.weight)
  const assisted = isAssisted(exerciseName)
  const { range, onTyped } = useLoadRange(exerciseName, Math.max(knownWeight ?? 0, weightValue ?? 0))

  return (
    <div className="live-set-panel mt-1 rounded-2xl border-2 border-azur-500 bg-azur-50 p-3">
      <div className="grid grid-cols-1 gap-x-5 gap-y-2 sm:grid-cols-2">
        <PopSlider
          label={`Répétitions, série ${setNumber}`}
          value={firstNumberIn(set.reps)}
          restingValue={lastReps ?? 10}
          min={1}
          max={30}
          step={1}
          format={(value) => `${value} reps`}
          onChange={(value) => onChange({ reps: String(value) })}
          zone={repsZone}
          marker={lastReps ? { value: lastReps, label: `Dernière fois\u00a0: ${lastReps}` } : null}
          text={{ value: set.reps, onChange: (value) => onChange({ reps: value }), inputMode: 'numeric', placeholder: '8' }}
        />
        <PopSlider
          label={`${assisted ? 'Aide' : 'Charge'}, série ${setNumber}`}
          value={weightValue}
          restingValue={knownWeight ?? 0}
          min={0}
          max={range.max}
          step={range.step}
          curve={LONG_RANGE_CURVE}
          format={(value) => (assisted ? formatAssistance(value) : value === 0 ? 'Poids du corps' : `${frenchNumber(value)} kg`)}
          onChange={(value) => onChange({ weight: frenchNumber(value) })}
          zone={(value) => loadZone(value, lastWeight, assisted)}
          marker={lastWeight ? { value: lastWeight, label: `Dernière fois\u00a0: ${frenchNumber(lastWeight)} kg` } : null}
          text={{
            value: set.weight,
            onChange: (value) => {
              onTyped(firstNumberIn(value))
              onChange({ weight: value })
            },
            inputMode: 'decimal',
            placeholder: assisted ? '25' : '62,5',
          }}
        />
      </div>

      <button
        type="button"
        onClick={onValidate}
        data-burst="💪,✅,⚡"
        data-burst-count="10"
        className="pop-btn pop-btn-primary mt-3 w-full"
      >
        ✓ Série {setNumber} faite
      </button>
    </div>
  )
}
