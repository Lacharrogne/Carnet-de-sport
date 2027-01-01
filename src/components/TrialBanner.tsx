import { SUBSCRIPTION_HUB_URL } from '../config/ecosystemLinks'
import type { EntitlementStatus } from '../hooks/useEntitlement'
import { TRIAL_ENDING_DAYS } from '../lib/reminders'

type TrialBannerProps = {
  status: EntitlementStatus
  daysLeft: number
}

/**
 * Bandeau d'essai (aligné sur les autres carnets) : rappelle les jours d'essai
 * restants et invite à s'abonner. Rien pour les abonnés.
 */
export default function TrialBanner({ status, daysLeft }: TrialBannerProps) {
  if (status === 'premium') {
    return null
  }

  const isExpired = status === 'expired'
  const isEnding = !isExpired && daysLeft <= TRIAL_ENDING_DAYS

  const message = isExpired
    ? 'Votre essai gratuit est terminé. Abonnez-vous pour continuer à suivre vos séances.'
    : isEnding
      ? `Plus que ${daysLeft} jour${daysLeft > 1 ? 's' : ''} d’essai\u00a0: abonnez-vous pour garder votre carnet.`
      : `Essai gratuit\u00a0: il vous reste ${daysLeft} jour${daysLeft > 1 ? 's' : ''}.`

  return (
    <div className={`pop-trial mb-0 ${isEnding || isExpired ? 'is-ending' : ''}`}>
      <span className="text-lg" aria-hidden="true">
        {isEnding || isExpired ? '⏳' : '🎁'}
      </span>
      <p className="min-w-0 flex-1">{message}</p>
      <a
        href={SUBSCRIPTION_HUB_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="pop-btn pop-btn-primary pop-btn-sm shrink-0"
      >
        {isEnding || isExpired ? 'S’abonner' : 'Voir l’offre'}
      </a>
    </div>
  )
}
