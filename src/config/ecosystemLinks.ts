// Liens transverses vers la suite « Les Carnets ».
export const VITRINE_URL = 'https://lescarnets.app'

// Paiement et abonnement centralisés sur la vitrine (un abonnement = tous les
// carnets). Les boutons « abonnement » de l'app pointent vers la page Tarifs.
export const SUBSCRIPTION_HUB_URL = `${VITRINE_URL}/#hub`
// Les prix, visibles sans compte (le Hub demande de se connecter).
export const VITRINE_PRICING_URL = `${VITRINE_URL}/#tarifs`

// Les autres carnets, tels que présentés dans l'app (passerelles sport → recettes).
export const ECOSYSTEM_LINKS = {
  recipes: {
    name: 'Carnet de recettes',
    emoji: '🍝',
    url: 'https://recettes.lescarnets.app',
    description:
      'Trouver des idées de repas, gérer ses recettes et mieux organiser sa cuisine.',
  },
} as const
