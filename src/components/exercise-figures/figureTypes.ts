/**
 * Une position de Chloé pour illustrer un exercice : quelques points
 * (cou, bassin, coudes, mains, genoux, pieds) dans un cadre de 120 × 100,
 * plus le matériel. Deux positions par exercice suffisent pour l'animation.
 */
export type Point = readonly [number, number]

/** Articulation du milieu (coude ou genou), puis extrémité (main ou pied). */
export type Limb = readonly [Point, Point]

export type FigureProp =
  /** Banc : ligne épaisse (le dessus), pieds jusqu'au sol. */
  | { kind: 'bench'; points: readonly Point[]; legs?: readonly (readonly [Point, Point])[]; width?: number }
  /** Barre vue de bout : un disque. */
  | { kind: 'barbell'; at: Point }
  /** Haltère : vu de bout (disque) ou de dessus (angle en degrés). */
  | { kind: 'dumbbell'; at: Point; angle?: number }
  /** Câble de poulie, de la poulie (en hauteur) à la main. */
  | { kind: 'cable'; from: Point; to: Point }
  /** Barre fixe ou barres parallèles, avec montants. */
  | { kind: 'bar'; from: Point; to: Point; posts?: readonly number[] }
  /** Boudin de maintien des pieds. */
  | { kind: 'roller'; at: Point }

export type FigurePose = {
  /** `side` : de profil, tournée vers la droite. `front` : de face (ou vue de dessus). */
  view: 'side' | 'front'
  neck: Point
  hip: Point
  /** De profil, visage vers le sol (pompes, gainage). */
  faceDown?: boolean
  /** De profil : [bras du fond, bras devant]. De face : [gauche, droite] de l'image. */
  arms: readonly [Limb, Limb]
  legs: readonly [Limb, Limb]
  props?: readonly FigureProp[]
}

/** Position de départ et position d'arrivée. */
export type ExerciseFigure = readonly [FigurePose, FigurePose]
