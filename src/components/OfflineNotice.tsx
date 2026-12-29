type OfflineNoticeProps = {
  isOffline: boolean
  waiting: number
  refused: number
}

const changes = (total: number) => `${total} changement${total > 1 ? 's' : ''}`

/** Prévient que l'écran montre une copie, ou que des changements attendent de partir. */
export default function OfflineNotice({ isOffline, waiting, refused }: OfflineNoticeProps) {
  if (!isOffline && waiting === 0) return null

  let detail = 'Vous voyez votre carnet tel qu’il était à la dernière connexion.'
  if (refused > 0) {
    detail = `Votre compte refuse ${changes(refused)}. Ouvrez la dernière séance ajoutée ou modifiée, vérifiez la durée et les nombres, puis enregistrez-la.`
  } else if (waiting > 0) {
    detail = `${changes(waiting)} gardé${waiting > 1 ? 's' : ''} sur cet appareil. L’envoi vers votre compte se fera au retour du réseau.`
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-5 md:px-8">
      <p
        role="status"
        className="rounded-2xl border border-slate-900 bg-amber-100 px-4 py-3 text-sm font-semibold leading-6 text-slate-900"
      >
        <span className="font-black">{isOffline ? 'Pas de réseau. ' : 'En attente d’envoi. '}</span>
        {detail}
      </p>
    </div>
  )
}
