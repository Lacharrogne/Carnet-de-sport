/**
 * Dernière copie, sur l'appareil, d'une liste du compte seulement consultée
 * sans réseau (pesées, modèles). Rangée par personne.
 */
export function readAccountCopy<Value>(name: string, userId: string): Value | null {
  try {
    return JSON.parse(localStorage.getItem(`cs-${name}-copy:${userId}`) ?? 'null') as Value | null
  } catch {
    return null
  }
}

export function keepAccountCopy(name: string, userId: string, value: unknown): void {
  try {
    localStorage.setItem(`cs-${name}-copy:${userId}`, JSON.stringify(value))
  } catch {
    // Plus de place : la liste reste sur le compte.
  }
}

export function forgetAccountCopy(name: string, userId: string): void {
  try {
    localStorage.removeItem(`cs-${name}-copy:${userId}`)
  } catch {
    // Stockage indisponible : rien à effacer.
  }
}
