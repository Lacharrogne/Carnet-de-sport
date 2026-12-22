import type { SportCategoryId } from '../types/workout'

/**
 * Cartes illustrées proposées pour les sports autres que la musculation.
 * Chaque nom a son dessin de Chloé (`components/exercise-figures/activities`,
 * ou celui de l'exercice du même nom) : un test le vérifie.
 */
export type ActivityGroup = {
  title: string
  names: readonly string[]
}

/** Les activités qui se règlent en répétitions, effort et repos. */
export const INTERVAL_ACTIVITY = 'Fractionné'

/** Les nages, enregistrées à part (`swimmingStyle`). */
export const SWIM_STROKES = ['Crawl', 'Brasse', 'Dos crawlé', 'Papillon'] as const

export const SPORT_ACTIVITIES: Partial<Record<SportCategoryId, ActivityGroup>> = {
  course: {
    title: 'Type de sortie',
    names: ['Footing', 'Sortie longue', INTERVAL_ACTIVITY, 'Allure seuil', 'Côtes', 'Gammes'],
  },
  trail: {
    title: 'Type de sortie',
    names: ['Sortie longue', 'Montées', 'Descentes', INTERVAL_ACTIVITY, 'Escaliers', 'Avec bâtons'],
  },
  marche: {
    title: 'Type de marche',
    names: ['Balade', 'Marche rapide', 'Marche nordique', 'En côte', 'Escaliers', 'Sur tapis'],
  },
  randonnee: {
    title: 'Type de rando',
    names: ['Avec sac à dos', 'Avec bâtons', 'Montées', 'Descentes', 'Sommet', 'Sans sac'],
  },
  velo: {
    title: 'Type de sortie',
    names: ['Endurance', 'Côtes', INTERVAL_ACTIVITY, 'Danseuse', 'Vélocité', 'Home trainer'],
  },
  vtt: {
    title: 'Type de sortie',
    names: ['Sentiers', 'Montées', 'Descentes', 'Sauts', 'Danseuse', INTERVAL_ACTIVITY],
  },
  natation: {
    title: 'Travail',
    names: ['Endurance', INTERVAL_ACTIVITY, 'Battements planche', 'Pull-buoy', 'Plongeons', 'Aquagym'],
  },
  hiit: {
    title: 'Exercices',
    names: [
      'Burpees',
      'Mountain climbers',
      'Jumping jacks',
      'Corde à sauter',
      'Montées de genoux',
      'Squat sauté',
      'Fentes sautées',
      'Pompes',
      'Planche',
      'Box jump',
      'Kettlebell swing',
      'Wall ball',
      'Thruster',
      'Sprint',
      'Boxe dans le vide',
    ],
  },
  yoga: {
    title: 'Postures',
    names: [
      'Chien tête en bas',
      'Cobra',
      'Posture de l’enfant',
      'Chat-vache',
      'Guerrier I',
      'Guerrier II',
      'Triangle',
      'Arbre',
      'Chaise',
      'Fente basse',
      'Pigeon',
      'Pince debout',
      'Pince assise',
      'Torsion assise',
      'Pont',
      'Planche',
      'Assise en tailleur',
      'Relaxation',
    ],
  },
  escalade: {
    title: 'Type de grimpe',
    names: ['Bloc', 'En tête', 'Moulinette', 'Dévers', 'Dalle', 'Poutre'],
  },
  autre: {
    title: 'Activité',
    names: ['Danse', 'Boxe', 'Football', 'Basket', 'Tennis', 'Ski', 'Arts martiaux', 'Rameur', 'Trottinette'],
  },
}

/** Zones proposées en pastilles, les plus sollicitées du sport en premier. */
const FIRST_ZONES: Partial<Record<SportCategoryId, readonly string[]>> = {
  musculation: ['Pectoraux', 'Dos', 'Épaules', 'Bras', 'Jambes', 'Fessiers', 'Abdos'],
  course: ['Jambes', 'Mollets', 'Cardio', 'Fessiers', 'Abdos'],
  trail: ['Jambes', 'Mollets', 'Cardio', 'Fessiers', 'Abdos'],
  marche: ['Jambes', 'Mollets', 'Cardio', 'Fessiers'],
  randonnee: ['Jambes', 'Mollets', 'Fessiers', 'Cardio', 'Dos'],
  velo: ['Jambes', 'Fessiers', 'Cardio', 'Mollets', 'Dos'],
  vtt: ['Jambes', 'Fessiers', 'Cardio', 'Bras', 'Dos'],
  natation: ['Épaules', 'Dos', 'Bras', 'Cardio', 'Jambes', 'Abdos'],
  hiit: ['Cardio', 'Jambes', 'Fessiers', 'Abdos', 'Épaules', 'Bras'],
  yoga: ['Hanches', 'Dos', 'Épaules', 'Jambes', 'Abdos'],
  escalade: ['Avant-bras', 'Dos', 'Bras', 'Épaules', 'Abdos', 'Jambes'],
}

export function zonesFor(category: SportCategoryId): string[] {
  return [...(FIRST_ZONES[category] ?? ['Cardio', 'Jambes', 'Dos', 'Bras', 'Abdos', 'Épaules'])]
}
