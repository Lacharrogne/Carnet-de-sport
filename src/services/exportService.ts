import { frenchNumber } from '../lib/sliderValues'
import { frenchDecimals } from '../lib/numberInput'
import { getDistanceUnit } from '../utils/sportDetails'
import { isAssisted } from '../lib/assistance'
import { SPORT_CATEGORIES } from '../data/sportOptions'
import type { BodyWeightEntry } from '../types/bodyWeight'
import type { Workout } from '../types/workout'
import { toDateKey } from '../lib/chartData'

/**
 * Export CSV « maison » (sans dépendance), pensé pour Excel/LibreOffice en
 * français : séparateur point-virgule, décimales à la virgule, BOM UTF-8.
 */

function escapeCell(value: string): string {
  const text = value ?? ''
  const needsQuotes = /[";\n]/.test(text)
  const escaped = text.replace(/"/g, '""')
  return needsQuotes ? `"${escaped}"` : escaped
}

function toCsv(header: string[], rows: string[][]): string {
  const lines = [header, ...rows].map((cells) => cells.map(escapeCell).join(';'))
  return '﻿' + lines.join('\r\n')
}

function download(filename: string, content: string) {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

function todayStamp(): string {
  return toDateKey(new Date())
}

function categoryLabel(id: string): string {
  return SPORT_CATEGORIES.find((category) => category.id === id)?.label ?? id
}

const TREND_LABELS: Record<Workout['trend'], string> = {
  progress: 'Progression',
  stable: 'Stable',
  regress: 'Régression',
  record: 'Record',
  first: 'Première séance',
}

/** Résumé compact des exercices de muscu d'une séance. */
function summarizeExercises(workout: Workout): string {
  const list = workout.details?.strengthExercises
  if (list && list.length > 0) {
    return list
      .filter((exercise) => exercise.name.trim())
      .map((exercise) => {
        const parts = [exercise.name.trim()]
        const setsReps = [exercise.sets, exercise.reps].filter(Boolean).join('×')
        if (setsReps) parts.push(setsReps)
        if (exercise.weight) parts.push(isAssisted(exercise.name) ? `(aide ${frenchDecimals(exercise.weight)})` : `@${frenchDecimals(exercise.weight)}`)
        return parts.join(' ')
      })
      .join(' | ')
  }

  const details = workout.details
  if (!details) return ''
  const bits: string[] = []
  if (details.distance) bits.push(`${frenchNumber(details.distance)} ${getDistanceUnit(workout.category)}`)
  if (details.pace) bits.push(details.pace)
  if (details.elevation) bits.push(`${frenchNumber(details.elevation)} m D+`)
  return bits.join(' · ')
}

export function exportWorkoutsToCsv(workouts: Workout[]) {
  const header = [
    'Date',
    'Titre',
    'Catégorie',
    'Durée (min)',
    'Intensité',
    'Ressenti',
    'Tendance',
    'Détails',
    'Notes',
    'À améliorer',
  ]

  const rows = [...workouts]
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((workout) => [
      workout.date,
      workout.title,
      categoryLabel(workout.category),
      frenchNumber(workout.duration ?? 0),
      workout.intensity,
      workout.feeling,
      TREND_LABELS[workout.trend] ?? '',
      summarizeExercises(workout),
      workout.notes ?? '',
      workout.improvementIdea ?? '',
    ])

  download(`seances-${todayStamp()}.csv`, toCsv(header, rows))
}

export function exportBodyWeightToCsv(entries: BodyWeightEntry[]) {
  const header = ['Date', 'Poids (kg)', 'Note']

  const rows = [...entries]
    .sort((a, b) => b.date.localeCompare(a.date))
    .map((entry) => [
      entry.date,
      String(entry.weight).replace('.', ','),
      entry.note ?? '',
    ])

  download(`poids-${todayStamp()}.csv`, toCsv(header, rows))
}
