import { useState } from 'react'
import type { LiveSet } from '../../lib/liveSession'
import { PopSlider } from '../ui/PopSlider'
import { compareToLast, firstNumberIn, frenchNumber, repsZone, weightRange } from '../../lib/sliderValues'

type LiveSetSlidersProps = {
  set: LiveSet
  setNumber: number
  /** Ce qui a été fait la dernière fois (reps, charge), pour le repère jaune. */
  lastReps: number | null
  lastWeight: number | null
  onChange: (patch: Partial<LiveSet>) => void
  onValidate: () => void
}

/**
 * Curseurs de la série en cours. Charge à 0 = poids du corps : on écrit « 0 »,
 * que le résumé de fin de séance lit comme « sans charge ».
 */
export function LiveSetSliders({ set, setNumber, lastReps, lastWeight, onChange, onValidate }: LiveSetSlidersProps) {
  const weightValue = firstNumberIn(set.weight)
  // Plage fixée à l'ouverture de la série : elle ne bouge pas sous le doigt.
  const [range] = useState(() => weightRange(Math.max(lastWeight ?? 0, weightValue ?? 0)))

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
          marker={lastReps ? { value: lastReps, label: `Dernière fois : ${lastReps}` } : null}
          text={{ value: set.reps, onChange: (value) => onChange({ reps: value }), inputMode: 'numeric', placeholder: '8' }}
        />
        <PopSlider
          label={`Charge, série ${setNumber}`}
          value={weightValue}
          restingValue={lastWeight ?? Math.round(range.max / 4)}
          min={0}
          max={range.max}
          step={range.step}
          format={(value) => (value === 0 ? 'Poids du corps' : `${frenchNumber(value)} kg`)}
          onChange={(value) => onChange({ weight: frenchNumber(value) })}
          zone={(value) => {
            const comparison = compareToLast(value, lastWeight)
            if (comparison === 'more' && lastWeight !== null) {
              return { label: `+${frenchNumber(value - lastWeight)} kg sur la dernière fois`, tone: 'hot' }
            }
            if (comparison === 'same') return { label: 'Comme la dernière fois', tone: 'mid' }
            return null
          }}
          marker={lastWeight ? { value: lastWeight, label: `Dernière fois : ${frenchNumber(lastWeight)} kg` } : null}
          text={{ value: set.weight, onChange: (value) => onChange({ weight: value }), inputMode: 'decimal', placeholder: '62,5' }}
        />
      </div>

      <button
        type="button"
        onClick={onValidate}
        data-burst="💪,✅,⚡"
        data-burst-count="10"
        className="mt-3 w-full rounded-full border-2 border-slate-900 bg-azur-500 px-5 py-3 text-base font-black text-white shadow-sm transition hover:bg-azur-600 active:translate-x-px active:translate-y-px active:shadow-none"
      >
        ✓ Série {setNumber} faite
      </button>
    </div>
  )
}
