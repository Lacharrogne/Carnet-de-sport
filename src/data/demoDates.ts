/**
 * Dates des données de démonstration, calculées à partir d'aujourd'hui.
 *
 * Les données d'exemple avaient des dates figées (mai 2026) : quelques mois
 * plus tard, la démo affichait « 0 séance cette semaine » et des graphiques
 * vides — exactement ce qu'il ne faut pas montrer à quelqu'un qui découvre.
 */

/** Date locale au format AAAA-MM-JJ, décalée de `offset` jours. */
export function demoDate(offset: number): string {
  const date = new Date()
  date.setDate(date.getDate() + offset)
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

export const daysAgo = (days: number) => demoDate(-days)
export const daysAhead = (days: number) => demoDate(days)
