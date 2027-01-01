import type { PageTitle } from './pageTitle'

export const SITE_NAME = 'Carnet de sport'

/** Une page de plus dans `App.tsx` : l'ajouter ici (test). Jamais de poids ni de donnée personnelle. */
export const PAGE_TITLES: Record<string, PageTitle> = {
  '/': 'Accueil',
  '/auth': ['Connexion', '{nom}'],
  '/workouts': 'Séances',
  '/workouts/new': 'Ajouter une séance',
  '/workouts/:workoutId': ['Séance', '{nom}'],
  '/workouts/:workoutId/edit': ['Modifier la séance', 'Modifier «\u00a0{nom}\u00a0»'],
  '/progress': 'Progression',
  '/templates': 'Modèles',
  '/templates/:templateId/start': ['Démarrer une séance', 'Démarrer «\u00a0{nom}\u00a0»'],
  '/templates/:templateId/edit': ['Modifier le modèle', 'Modifier le modèle «\u00a0{nom}\u00a0»'],
  '/body': 'Profil physique',
  '/planning': 'Planning',
  '/planning/:plannedId/start': ['Démarrer une séance', 'Démarrer «\u00a0{nom}\u00a0»'],
  '/profile': 'Mon profil',
  '/challenges': 'Défis',
  '/tools': 'Outils',
  '/seance-live': 'Séance en direct',
  '/minuteur': 'Minuteur',
  '/avis': 'Votre avis',
}
