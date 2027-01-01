/**
 * Valeurs acceptées par la base. Certaines colonnes ne prennent que des
 * nombres entiers (durées en minutes, objectif, taille, âge) : y envoyer
 * « 25,38 » fait refuser tout l'enregistrement. Pur et testé.
 */

/** Durée en minutes entières, jamais 0 pour une vraie durée. */
export function wholeMinutes(minutes: number): number {
  if (!Number.isFinite(minutes) || minutes <= 0) return 0
  return Math.max(1, Math.round(minutes))
}

/** Entier entre deux bornes ; `fallback` si la valeur n'est pas un nombre. */
export function wholeBetween(value: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(value)) return fallback
  return Math.min(max, Math.max(min, Math.round(value)))
}

/** Total de minutes affiché : 25,38 + 34,62 donne 60, et 179,6 n'est pas encore 180. */
export function wholeTotal(minutes: number): number {
  return Math.floor(minutes + 0.02)
}

type ExactDuration = { exactDuration?: number }

/**
 * Prépare une durée pour la base : minutes entières dans la colonne, durée
 * exacte (27:58) à côté, dans `details`, seulement quand il y a des secondes.
 */
export function packDuration<Details extends object>(
  minutes: number,
  details: Details | null | undefined,
): { minutes: number; details: (Details & ExactDuration) | null } {
  const whole = wholeMinutes(minutes)
  const exact = Number.isFinite(minutes) && minutes > 0 && minutes !== whole
  return {
    minutes: whole,
    details: exact ? { ...(details ?? ({} as Details)), exactDuration: minutes } : (details ?? null),
  }
}

/** Relit la durée exacte, sauf si la colonne a été changée depuis par ailleurs. */
export function unpackDuration<Details extends object>(minutes: number, stored: Details | null | undefined) {
  if (!stored || !('exactDuration' in stored)) return { minutes, details: stored ?? undefined }
  const { exactDuration, ...rest } = stored as Details & ExactDuration
  const matches = typeof exactDuration === 'number' && wholeMinutes(exactDuration) === minutes
  return {
    minutes: matches ? exactDuration : minutes,
    details: Object.keys(rest).length > 0 ? (rest as unknown as Details) : undefined,
  }
}

/** Que faire après un enregistrement refusé : on n'accuse la connexion que si c'est elle. */
export function saveAdvice(error: unknown): string {
  const { code = '', message = '' } = (error ?? {}) as { code?: unknown; message?: unknown }
  const text = String(message)
  if (/failed to fetch|networkerror|load failed|network request|fetch failed/i.test(text)) {
    return 'Vérifiez votre connexion et réessayez dans un instant.'
  }
  if (/^(PGRST30\d|42501|401)$/.test(String(code)) || /jwt/i.test(text)) {
    return 'Votre session a expiré\u00a0: rechargez la page, reconnectez-vous puis réessayez.'
  }
  if (/^2[23]/.test(String(code))) {
    return "Une des valeurs n'est pas acceptée\u00a0: vérifiez la durée et les nombres saisis."
  }
  return 'Réessayez dans un instant.'
}
