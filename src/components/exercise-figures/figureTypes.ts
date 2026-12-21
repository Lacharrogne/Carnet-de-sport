/**
 * Une position de Chloé pour illustrer un exercice : quelques points
 * (cou, bassin, coudes, mains, genoux, pieds) et le matériel. Le cadre est
 * calculé ensuite (`figureGeometry.ts`) : la position absolue importe peu,
 * seules comptent les proportions et le sol (y = 93).
 */
export type Point = readonly [number, number]

/** Articulation du milieu (coude ou genou), puis extrémité (main ou pied). */
export type Limb = readonly [Point, Point]

export type FigureProp =
  /** Banc, siège ou plateau : ligne épaisse, avec pieds éventuels. */
  | { kind: 'bench'; points: readonly Point[]; legs?: readonly (readonly [Point, Point])[]; width?: number }
  /** Barre vue de bout : un disque. */
  | { kind: 'barbell'; at: Point }
  /** Barre vue de face : la barre entre les mains, un disque à chaque bout. */
  | { kind: 'longbar'; from: Point; to: Point }
  /** Haltère : vu de bout (disque) ou de côté (angle en degrés). */
  | { kind: 'dumbbell'; at: Point; angle?: number }
  /** Câble, de la poulie à la main ; `post` dessine le montant jusqu'au sol. */
  | { kind: 'cable'; from: Point; to: Point; post?: boolean }
  /** Barre fixe, barres parallèles ou poignée, avec montants éventuels. */
  | { kind: 'bar'; from: Point; to: Point; posts?: readonly number[] }
  /** Boudin de maintien (pieds, chevilles), avec ou sans montant. */
  | { kind: 'roller'; at: Point; post?: boolean }
  /** Roue abdominale. */
  | { kind: 'wheel'; at: Point }
  /** Kettlebell tenue par la poignée (`at` = la main). */
  | { kind: 'kettlebell'; at: Point }
  /** Médecine-ball. */
  | { kind: 'ball'; at: Point }
  /** Corde à sauter : d'une main à l'autre en passant par `through`. */
  | { kind: 'rope'; from: Point; to: Point; through: Point }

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
  /** De profil : chaussures orientées (degrés, 0 = pointe vers l'avant), sinon rondes. */
  shoes?: readonly [number | null, number | null]
  props?: readonly FigureProp[]
}

/** Position de départ et position d'arrivée. */
export type ExerciseFigure = readonly [FigurePose, FigurePose]
