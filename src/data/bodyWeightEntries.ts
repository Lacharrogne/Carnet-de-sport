import type { BodyWeightEntry } from '../types/bodyWeight'
import { daysAgo } from './demoDates'

/** Historique de poids fictif du mode démo (non sauvegardé), jusqu'à aujourd'hui. */
export const DEMO_BODY_WEIGHT_ENTRIES: BodyWeightEntry[] = [
  { id: 'demo-w1', date: daysAgo(84), weight: 76.2 },
  { id: 'demo-w2', date: daysAgo(70), weight: 75.6 },
  { id: 'demo-w3', date: daysAgo(56), weight: 75.1 },
  { id: 'demo-w4', date: daysAgo(42), weight: 74.3 },
  { id: 'demo-w5', date: daysAgo(28), weight: 73.8 },
  { id: 'demo-w6', date: daysAgo(14), weight: 73.0 },
  { id: 'demo-w7', date: daysAgo(1), weight: 72.6 },
]
