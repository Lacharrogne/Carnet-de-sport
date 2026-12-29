import { VITRINE_URL } from '../config/ecosystemLinks'

const HUB_URL = `${VITRINE_URL}/#hub`

/**
 * Écran de verrouillage affiché quand l'essai est terminé et que l'utilisateur
 * n'a pas d'abonnement qui débloque le Carnet de sport. Ne s'affiche que si
 * `ENFORCE_TRIAL` est activé (donc inerte tant que le paiement n'est pas lancé).
 */
export default function SubscriptionGate() {
  return (
    <main className="flex min-h-[80vh] items-center justify-center px-5 text-slate-900">
      <section className="w-full max-w-lg bg-white text-center rounded-3xl shadow-md p-6 md:p-8">
        <img
          src="/logo-192.webp"
          alt="Carnet de sport"
          className="mx-auto h-16 w-16 object-contain"
        />

        <h1 className="pop-title mt-5">
          Votre essai est terminé
        </h1>

        <p className="mt-4 text-base leading-7 text-slate-700">
          Débloquez le Carnet de sport pour continuer à suivre vos séances, votre
          progression et vos records. Vous pouvez vous abonner à ce carnet seul, ou à
          l’offre complète «&nbsp;Les Carnets&nbsp;» qui débloque les trois.
        </p>

        <a
          href={HUB_URL}
          className="pop-btn pop-btn-primary mt-7"
        >
          Voir les abonnements
        </a>

        <p className="mt-4 text-sm text-slate-500">
          Vos données sont conservées&nbsp;: tout revient dès que vous vous abonnez.
        </p>
      </section>
    </main>
  )
}
