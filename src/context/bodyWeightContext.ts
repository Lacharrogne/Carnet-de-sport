import { createContext, useContext, useMemo } from 'react'
import { withBodyweightLoads } from '../lib/bodyweightLoad'
import type { BodyWeightEntry } from '../types/bodyWeight'
import type { Workout } from '../types/workout'

/**
 * Poids corporel courant (kg) partagé dans l'app pour estimer les calories
 * brûlées là où on ne veut pas faire transiter le profil complet. 0 = inconnu
 * (les calories ne sont alors pas affichées).
 */
export const BodyWeightContext = createContext<number>(0)

export function useBodyWeight() {
  return useContext(BodyWeightContext)
}

/** Pesées et poids du profil, pour la charge réelle des exercices au poids du corps. */
export type BodyWeightHistory = { entries: BodyWeightEntry[]; fallback: number }

export const BodyWeightHistoryContext = createContext<BodyWeightHistory>({ entries: [], fallback: 0 })

/** Copie de la séance avec la charge réelle des exercices au poids du corps (calculs seulement). */
export function useWorkoutWithLoads(workout: Workout): Workout {
  const { entries, fallback } = useContext(BodyWeightHistoryContext)
  return useMemo(() => withBodyweightLoads(workout, entries, fallback), [workout, entries, fallback])
}
