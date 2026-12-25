import type { SportCategoryId } from '../types/workout'

export type SportDetailMode =
  | 'strength'
  | 'endurance'
  | 'bike'
  | 'swim'
  | 'mobility'
  | 'climb'
  | 'simple'

export function getSportDetailMode(category: SportCategoryId): SportDetailMode {
  if (category === 'musculation') {
    return 'strength'
  }

  if (
    category === 'course' ||
    category === 'trail' ||
    category === 'marche' ||
    category === 'randonnee'
  ) {
    return 'endurance'
  }

  if (category === 'velo' || category === 'vtt') {
    return 'bike'
  }

  if (category === 'natation') {
    return 'swim'
  }

  if (category === 'hiit' || category === 'yoga') {
    return 'mobility'
  }

  if (category === 'escalade') {
    return 'climb'
  }

  return 'simple'
}

export function getDistanceUnit(category: SportCategoryId) {
  if (category === 'natation') {
    return 'm'
  }

  return 'km'
}

/** « 5,6 km », « 1 200 m » : la natation est notée en mètres. */
export function formatDistance(distance: number, category: SportCategoryId) {
  return `${distance.toLocaleString('fr-FR', { maximumFractionDigits: 2 })} ${getDistanceUnit(category)}`
}

export function getElevationLabel(category: SportCategoryId) {
  if (category === 'escalade') {
    return 'Mètres grimpés'
  }

  return 'Dénivelé'
}

export function getPaceLabel(category: SportCategoryId) {
  if (category === 'velo' || category === 'vtt') {
    return 'Rythme'
  }

  if (category === 'natation') {
    return 'Allure'
  }

  return 'Allure'
}