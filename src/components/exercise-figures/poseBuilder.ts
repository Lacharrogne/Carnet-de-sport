/**
 * Construire une position par angles plutôt que par points : chaque segment
 * garde sa longueur, donc Chloé garde les mêmes proportions d'un exercice à
 * l'autre. Angles en degrés : 0 = vers la droite, 90 = vers le bas,
 * -90 = vers le haut, 180 = vers la gauche. De profil, Chloé regarde à droite.
 */
import { FLOOR_Y, add, direction, hipPoints, scale, shoulderPoints, sub } from './figureGeometry'
import type { FigurePose, FigureProp, Limb, Point } from './figureTypes'

export const TORSO = 26
export const UPPER_ARM = 14
export const FOREARM = 13
export const THIGH = 18
export const SHIN = 17
/** Hauteur du pied (centre de la chaussure) quand il repose au sol. */
export const FOOT_Y = FLOOR_Y - 4

/** [angle du segment haut, angle du segment bas, raccourci haut, raccourci bas]. */
export type LimbAngles = readonly [number, number, number?, number?]

export type Joints = {
  neck: Point
  hip: Point
  /** Vers l'arrière du dos (de profil) : pour poser une barre sur les épaules. */
  back: Point
  shoulders: [Point, Point]
  elbows: [Point, Point]
  hands: [Point, Point]
  knees: [Point, Point]
  feet: [Point, Point]
}

type Anchor = 'hip' | 'neck' | 'hand' | 'grip' | 'foot' | 'knee'

export type PoseSpec = {
  view: 'side' | 'front'
  /** Angle du buste, du bassin vers le cou (-90 = droit). */
  torso?: number
  torsoLength?: number
  arms: readonly [LimbAngles, LimbAngles]
  legs: readonly [LimbAngles, LimbAngles]
  faceDown?: boolean
  shoes?: readonly [number | null, number | null]
  /**
   * Point fixe : le bassin, le cou, le milieu des deux mains (`grip`), ou la
   * main, le pied ou le genou de devant (à droite de face). Par défaut, le pied le plus bas posé au sol.
   */
  anchor?: readonly [Anchor, Point]
  props?: (joints: Joints) => FigureProp[]
}

function limb(from: Point, angles: LimbAngles, upper: number, lower: number): Limb {
  const [a, b, k1 = 1, k2 = 1] = angles
  const middle = add(from, scale(direction(a), upper * k1))
  return [middle, add(middle, scale(direction(b), lower * k2))]
}

function shift(point: Point, by: Point): Point {
  return add(point, by)
}

export function pose(spec: PoseSpec): FigurePose {
  const neck0 = add([0, 0], scale(direction(spec.torso ?? -90), spec.torsoLength ?? TORSO))
  const base = { view: spec.view, neck: neck0, hip: [0, 0] as Point }
  const shoulders = shoulderPoints(base)
  const hips = hipPoints(base)
  const arms = [
    limb(shoulders[0], spec.arms[0], UPPER_ARM, FOREARM),
    limb(shoulders[1], spec.arms[1], UPPER_ARM, FOREARM),
  ] as const
  const legs = [
    limb(hips[0], spec.legs[0], THIGH, SHIN),
    limb(hips[1], spec.legs[1], THIGH, SHIN),
  ] as const

  const [anchor, target] = spec.anchor ?? [
    'foot',
    [legs[1][1][1] >= legs[0][1][1] ? legs[1][1][0] : legs[0][1][0], FOOT_Y],
  ]
  const lowest: Point = legs[1][1][1] >= legs[0][1][1] ? legs[1][1] : legs[0][1]
  const source: Point =
    anchor === 'hip'
      ? [0, 0]
      : anchor === 'neck'
        ? neck0
        : anchor === 'hand'
          ? arms[1][1]
          : anchor === 'grip'
            ? middle(arms[0][1], arms[1][1])
          : anchor === 'knee'
            ? legs[1][0]
            : spec.anchor
              ? legs[1][1]
              : lowest
  const by = sub(target, source)

  const moveLimb = (item: Limb): Limb => [shift(item[0], by), shift(item[1], by)]
  const result: FigurePose = {
    view: spec.view,
    neck: shift(neck0, by),
    hip: by,
    faceDown: spec.faceDown,
    shoes: spec.shoes,
    arms: [moveLimb(arms[0]), moveLimb(arms[1])],
    legs: [moveLimb(legs[0]), moveLimb(legs[1])],
  }

  if (spec.props) {
    const up = direction(spec.torso ?? -90)
    result.props = spec.props({
      neck: result.neck,
      hip: result.hip,
      back: [up[1], -up[0]],
      shoulders: [shift(shoulders[0], by), shift(shoulders[1], by)],
      elbows: [result.arms[0][0], result.arms[1][0]],
      hands: [result.arms[0][1], result.arms[1][1]],
      knees: [result.legs[0][0], result.legs[1][0]],
      feet: [result.legs[0][1], result.legs[1][1]],
    })
  }

  return result
}

/** Milieu de deux points (les deux mains sur une barre, par exemple). */
export const middle = (a: Point, b: Point): Point => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]

/** Décale un point, pour poser un accessoire un peu à côté d'une main. */
export const offset = (point: Point, dx: number, dy: number): Point => [point[0] + dx, point[1] + dy]
