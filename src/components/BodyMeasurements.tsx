import { useMemo, useState } from 'react'

import Button from './ui/Button'
import TrendLineChart from './charts/TrendLineChart'
import type { ChartPoint } from './charts/WeeklyBarChart'
import {
  MEASUREMENT_FIELDS,
  useMeasurements,
  type BodyMeasurementEntry,
  type MeasurementField,
} from '../services/measurementsStorage'
import { toDateKey } from '../lib/chartData'
import { useDialogs } from '../context/dialogContext'

function getTodayKey(): string {
  return toDateKey(new Date())
}

function formatDate(date: string): string {
  try {
    return new Date(`${date}T12:00:00`).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'short',
    })
  } catch {
    return date
  }
}

const INPUT_CLASS = 'pop-field'

export default function BodyMeasurements() {
  const { entries, addEntry, deleteEntry } = useMeasurements()
  const { confirm } = useDialogs()

  const handleDelete = async (entry: BodyMeasurementEntry) => {
    const confirmed = await confirm({
      title: 'Supprimer ces mesures',
      message: `Supprimer les mesures du ${formatDate(entry.date)}\u00a0?`,
      confirmLabel: 'Supprimer',
      tone: 'danger',
    })
    if (confirmed) deleteEntry(entry.id)
  }

  const [date, setDate] = useState(getTodayKey)
  const [values, setValues] = useState<Record<MeasurementField, string>>({
    waist: '',
    chest: '',
    arm: '',
    thigh: '',
    hips: '',
  })
  const [error, setError] = useState('')
  const [chartField, setChartField] = useState<MeasurementField>('waist')

  const sorted = useMemo(
    () => [...entries].sort((a, b) => a.date.localeCompare(b.date)),
    [entries],
  )

  const chartData: ChartPoint[] = useMemo(
    () =>
      sorted
        .filter((entry) => typeof entry[chartField] === 'number')
        .map((entry) => ({
          label: formatDate(entry.date),
          fullLabel: new Date(`${entry.date}T12:00:00`).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }),
          value: entry[chartField] as number,
        })),
    [sorted, chartField],
  )

  function handleSubmit() {
    const entry: BodyMeasurementEntry = { id: date, date }
    let hasValue = false
    const refused: string[] = []
    for (const field of MEASUREMENT_FIELDS) {
      const raw = values[field.key].trim().replace(',', '.')
      const parsed = Number(raw)
      // Au millimètre, comme la base ; au-delà de 3 m, c'est une faute de frappe.
      if (raw && parsed >= 0.1 && parsed <= 300) {
        entry[field.key] = Math.round(parsed * 10) / 10
        hasValue = true
      } else if (raw) {
        refused.push(field.label.toLowerCase())
      }
    }
    // Rien n'est enregistré à moitié : la personne corrige, sa saisie reste là.
    if (refused.length > 0) {
      setError(`Vérifiez ces mesures (en cm, 300 au plus)\u00a0: ${refused.join(', ')}.`)
      return
    }
    if (!date) {
      setError('Choisissez une date.')
      return
    }
    if (!hasValue) {
      setError('Remplissez au moins une mesure.')
      return
    }
    setError('')
    addEntry(entry)
    setValues({ waist: '', chest: '', arm: '', thigh: '', hips: '' })
  }

  const recent = [...sorted].reverse().slice(0, 6)

  return (
    <section className="mt-8 bg-white rounded-3xl shadow-sm p-5 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-slate-900 text-2xl">Mensurations</h2>
          <p className="mt-1 text-sm text-slate-600">
            Suivez l'évolution de votre corps (en cm), au-delà du poids.
          </p>
        </div>
      </div>

      {/* Saisie */}
      <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <label className="block">
          <span className="mb-1.5 block text-xs font-black uppercase tracking-wide text-slate-600">
            Date
          </span>
          <input
            type="date"
            value={date}
            max={getTodayKey()}
            onChange={(event) => setDate(event.target.value)}
            className={INPUT_CLASS}
          />
        </label>

        {MEASUREMENT_FIELDS.map((field) => (
          <label key={field.key} className="block">
            <span className="mb-1.5 block text-xs font-black uppercase tracking-wide text-slate-600">
              {field.emoji} {field.label}
            </span>
            <input
              inputMode="decimal"
              value={values[field.key]}
              onChange={(event) =>
                setValues((prev) => ({
                  ...prev,
                  [field.key]: event.target.value,
                }))
              }
              placeholder="cm"
              className={INPUT_CLASS}
            />
          </label>
        ))}
      </div>

      {error ? (
        <p role="alert" className="mt-3 text-sm font-bold text-red-700">{error}</p>
      ) : null}

      <Button size="lg" onClick={handleSubmit} className="mt-4">
        Enregistrer la mensuration
      </Button>

      {/* Graphe */}
      <div className="mt-8">
        <div className="mb-3 flex flex-wrap gap-2">
          {MEASUREMENT_FIELDS.map((field) => (
            <button
              key={field.key}
              type="button"
              onClick={() => setChartField(field.key)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-black transition ${
                chartField === field.key
                  ? 'bg-azur-400 text-white'
                  : 'border border-slate-900 bg-white text-slate-700 hover:bg-azur-50'
              }`}
            >
              {field.label}
            </button>
          ))}
        </div>

        <TrendLineChart
          data={chartData}
          formatValue={(value) => `${value.toLocaleString('fr-FR')} cm`}
          emptyLabel="Pas encore de mesure pour cette zone."
          yBaseline="auto"
        />
      </div>

      {/* Historique récent */}
      {recent.length > 0 && (
        <div className="mt-6 space-y-2">
          {recent.map((entry) => (
            <div
              key={entry.id}
              className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-2xl border border-slate-200 bg-slate-50"
            >
              <span className="text-sm font-black text-slate-900">
                {new Date(`${entry.date}T12:00:00`).toLocaleDateString('fr-FR', {
                  day: '2-digit',
                  month: 'long',
                  year: 'numeric',
                })}
              </span>

              <span className="flex flex-wrap gap-x-3 gap-y-1 text-xs font-bold text-slate-700">
                {MEASUREMENT_FIELDS.filter(
                  (field) => typeof entry[field.key] === 'number',
                ).map((field) => (
                  <span key={field.key}>
                    {field.emoji} {entry[field.key]?.toLocaleString('fr-FR')}&nbsp;cm
                  </span>
                ))}
              </span>

              <button
                type="button"
                onClick={() => void handleDelete(entry)}
                className="rounded-full border border-red-400/20 bg-red-400/10 px-3 py-1.5 text-xs font-black text-red-700 transition hover:bg-red-400/20"
              >
                Supprimer
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}
