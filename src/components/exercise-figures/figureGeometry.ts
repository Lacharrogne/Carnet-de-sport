/**
 * Géométrie des illustrations : où se placent la tête, les épaules et les
 * hanches à partir du cou et du bassin, et quel cadre montrer pour que
 * Chloé et son matériel soient centrés, à la même échelle d'une carte à
 * l'autre autant que possible, avec le sol en bas.
 */
import type { ExerciseFigure, FigurePose, FigureProp, Point } from './figureTypes'

export const FLOOR_Y = 93
/** Haut du cadre d'une pile de poids. */
export const STACK_TOP = 38
/** Bas du trait de sol : rien n'est dessiné en dessous. */
export const FLOOR_BOTTOM = FLOOR_Y + 2
export const HEAD_RADIUS = 11.5
/** Distance du cou au centre de la tête. */
export const HEAD_OFFSET = 14
/** Proportions des cartes (largeur / hauteur). */
export const FRAME_RATIO = 6 / 5
/** Largeur minimale du cadre : une figure compacte n'est pas grossie à l'excès. */
export const MIN_FRAME_WIDTH = 100

export const sub = (a: Point, b: Point): Point => [a[0] - b[0], a[1] - b[1]]
export const add = (a: Point, b: Point): Point => [a[0] + b[0], a[1] + b[1]]
export const scale = (a: Point, k: number): Point => [a[0] * k, a[1] * k]
export const unit = (a: Point): Point => {
  const length = Math.hypot(a[0], a[1]) || 1
  return [a[0] / length, a[1] / length]
}
/** Direction d'un angle en degrés (0 = droite, 90 = bas). */
export const direction = (degrees: number): Point => [
  Math.cos((degrees * Math.PI) / 180),
  Math.sin((degrees * Math.PI) / 180),
]

/** Vers le haut du buste (du bassin vers le cou). */
export const torsoUp = (pose: Pick<FigurePose, 'neck' | 'hip'>): Point => unit(sub(pose.neck, pose.hip))

export const headCenter = (pose: Pick<FigurePose, 'neck' | 'hip'>): Point =>
  add(pose.neck, scale(torsoUp(pose), HEAD_OFFSET))

/** Épaules : au cou de profil, écartées de part et d'autre de face. */
export function shoulderPoints(pose: Pick<FigurePose, 'neck' | 'hip' | 'view'>): [Point, Point] {
  const up = torsoUp(pose)
  if (pose.view === 'side') {
    const shoulder = sub(pose.neck, scale(up, 3))
    return [shoulder, shoulder]
  }
  const across: Point = [-up[1], up[0]]
  return [sub(pose.neck, scale(across, 7)), add(pose.neck, scale(across, 7))]
}

export function hipPoints(pose: Pick<FigurePose, 'neck' | 'hip' | 'view'>): [Point, Point] {
  if (pose.view === 'side') return [pose.hip, pose.hip]
  const up = torsoUp(pose)
  const across: Point = [-up[1], up[0]]
  return [sub(pose.hip, scale(across, 4)), add(pose.hip, scale(across, 4))]
}

type Box = { minX: number; minY: number; maxX: number; maxY: number }

function grow(box: Box, [x, y]: Point, margin: number) {
  box.minX = Math.min(box.minX, x - margin)
  box.minY = Math.min(box.minY, y - margin)
  box.maxX = Math.max(box.maxX, x + margin)
  box.maxY = Math.max(box.maxY, y + margin)
}

function propPoints(prop: FigureProp): [Point, number][] {
  switch (prop.kind) {
    case 'bench':
      return [
        ...prop.points.map((point): [Point, number] => [point, (prop.width ?? 5) / 2 + 3]),
        ...(prop.legs ?? []).flat().map((point): [Point, number] => [point, 2]),
      ]
    case 'barbell':
      return [[prop.at, 10.5]]
    case 'longbar': {
      const along = unit(sub(prop.to, prop.from))
      return [
        [sub(prop.from, scale(along, 12)), 8],
        [add(prop.to, scale(along, 12)), 8],
      ]
    }
    case 'dumbbell':
      return [[prop.at, 9]]
    case 'cable':
      return [[prop.from, 4], [prop.to, 2], ...(prop.post === false ? [] : [[[prop.from[0], FLOOR_Y], 2] as [Point, number]])]
    case 'bar':
      return [[prop.from, 4], [prop.to, 4]]
    case 'roller':
      return [[prop.at, 6]]
    case 'stack':
      return [[[prop.x, STACK_TOP], 10], [[prop.x, FLOOR_Y], 10]]
    case 'wheel':
      return [[prop.at, 7]]
    case 'kettlebell':
      return [[prop.at, 3], [[prop.at[0], prop.at[1] + 7], 7.5]]
    case 'ball':
      return [[prop.at, 9]]
    case 'rope':
      return [[prop.from, 2], [prop.to, 2], [prop.through, 3]]
    case 'stick':
      return [[prop.from, 3], [prop.to, 3]]
    case 'bike':
      return [[prop.rear, 15], [prop.front, 15], [prop.seat, 5], [prop.bar, 4]]
    case 'water':
      return [[[prop.from, prop.y], 0], [[prop.to, prop.y], 0]]
    case 'hold':
      return [[prop.at, 5]]
    case 'pack':
      return [[prop.at, 13]]
    case 'racket':
      return [[prop.at, 2], [add(prop.at, scale(direction(prop.angle), 17)), 8]]
  }
}

/**
 * Le rectangle qui contient les deux positions. Le bas est toujours juste
 * sous le sol : ce qui passerait dessous (queue de cheval d'une figure
 * allongée, pieds d'un banc) est coupé au dessin.
 */
export function figureBounds(figure: ExerciseFigure): Box {
  const box: Box = { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: FLOOR_BOTTOM }
  for (const pose of figure) {
    // La queue de cheval dépasse du cercle de la tête, surtout de profil.
    grow(box, headCenter(pose), HEAD_RADIUS + (pose.view === 'side' ? 9 : 4))
    for (const point of [pose.neck, pose.hip]) grow(box, point, pose.view === 'side' ? 9 : 11)
    for (const limb of [...pose.arms, ...pose.legs]) {
      grow(box, limb[0], 6)
      grow(box, limb[1], 7)
    }
    for (const prop of pose.props ?? []) {
      for (const [point, margin] of propPoints(prop)) grow(box, point, margin)
    }
  }
  box.maxY = FLOOR_BOTTOM
  return box
}

/**
 * Cadre à montrer (x, y, largeur, hauteur), aux proportions des cartes.
 * Trop haut : on élargit des deux côtés. Trop large : on monte le haut du
 * cadre, le sol reste en bas.
 */
export function figureViewBox(figure: ExerciseFigure, padding = 4): [number, number, number, number] {
  const box = figureBounds(figure)
  let width = box.maxX - box.minX + padding * 2
  let height = box.maxY - box.minY + padding
  const centerX = (box.minX + box.maxX) / 2
  const bottom = box.maxY

  if (width / height < FRAME_RATIO) width = height * FRAME_RATIO
  else height = width / FRAME_RATIO

  if (width < MIN_FRAME_WIDTH) {
    width = MIN_FRAME_WIDTH
    height = width / FRAME_RATIO
  }

  return [centerX - width / 2, bottom - height, width, height]
}
