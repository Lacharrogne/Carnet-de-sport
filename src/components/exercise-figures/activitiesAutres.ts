import type { ExerciseFigure, FigurePose, FigureProp, Point } from './figureTypes'
import { FOOT_Y, offset, pose, rig, swapped, type Joints, type LimbAngles } from './poseBuilder'
import { HIGH_KNEES_FIGURE, SPRINT_FIGURE } from './activitiesDehors'
import { ABDOS_FIGURES } from './abdos'

/** HIIT (mouvements absents de la musculation), escalade et autres activités. */

type Limbs = readonly [LimbAngles, LimbAngles]
const both = (angles: LimbAngles): Limbs => [angles, angles]

// ---------------------------------------------------------------------------
// HIIT
// ---------------------------------------------------------------------------

const SPLIT: Limbs = [[128, 100], [38, 94]]
const JUMP_LUNGE: ExerciseFigure = [
  pose({ view: 'side', arms: [[50, -40], [130, 40]], legs: [[112, 150], [20, 94]], shoes: [80, 0] }),
  pose({ view: 'side', arms: both([-70, -80]), legs: SPLIT, anchor: ['hip', [0, 42]], shoes: [60, 20] }),
]
const GUARD: Limbs = [[60, -70], [72, -62]]
const box = (arms: Limbs, torso = -84, props?: (j: Joints) => FigureProp[]) =>
  pose({ view: 'side', torso, arms, legs: [[116, 100], [66, 92]], shoes: [10, 0], anchor: ['foot', [40, FOOT_Y]], props })
const SHADOW_BOXING: ExerciseFigure = [box(GUARD), box([[60, -70], [-2, -4]], -78)]

export const HIIT_FIGURES: Record<string, ExerciseFigure> = {
  'Montées de genoux': HIGH_KNEES_FIGURE,
  'Fentes sautées': JUMP_LUNGE,
  Planche: ABDOS_FIGURES.Gainage,
  Sprint: SPRINT_FIGURE,
  'Boxe dans le vide': swapped(SHADOW_BOXING),
}

// ---------------------------------------------------------------------------
// Escalade : le mur à droite, mains et pieds sur les prises.
// ---------------------------------------------------------------------------

type Climb = {
  /** x du mur à une hauteur donnée. */
  wall: (y: number) => number
  top?: number
  hips: readonly [Point, Point]
  torso: number
  extra?: (hip: Point) => FigureProp[]
  /** Hauteurs des mains et des pieds, par image : [main loin, main près, pied loin, pied près]. */
  grips: readonly [readonly [number, number, number, number], readonly [number, number, number, number]]
}

function climb({ wall, top = 0, hips, torso, extra, grips }: Climb): ExerciseFigure {
  const surface: FigureProp = { kind: 'bench', points: [[wall(top) + 9, top], [wall(93) + 9, 93]], width: 7 }
  const heights = [...new Set(grips.flat())]
  const holds = heights.map((y, index): FigureProp => ({ kind: 'hold', at: [wall(y) + 2, y], tone: index % 2 ? 'azur' : 'sun' }))
  const frame = (index: 0 | 1): FigurePose => {
    const [farHand, nearHand, farFoot, nearFoot] = grips[index]
    return rig({
      hip: hips[index],
      torso,
      hands: [[wall(farHand) - 1, farHand], [wall(nearHand) - 1, nearHand]],
      feet: [[wall(farFoot) - 6, farFoot - 3], [wall(nearFoot) - 6, nearFoot - 3]],
      shoes: [0, 0],
      props: [surface, ...holds, ...(extra?.(hips[index]) ?? [])],
    })
  }
  return [frame(0), frame(1)]
}

const vertical = () => 88
const LADDER: Climb['grips'] = [[14, 28, 84, 70], [14, 4, 60, 70]]
const mat: FigureProp = { kind: 'bench', points: [[34, 88], [74, 88]], width: 8 }
const BOULDER = climb({ wall: vertical, top: 4, hips: [[70, 52], [70, 44]], torso: -84, grips: [[20, 34, 78, 66], [20, 10, 56, 66]], extra: () => [mat] })
const LEAD = climb({
  wall: vertical,
  top: -14,
  hips: [[70, 50], [70, 40]],
  torso: -84,
  grips: LADDER,
  extra: (hip) => [{ kind: 'stick', from: [hip[0] - 2, hip[1]], to: [58, 92], width: 1.2, tone: 'sun' }],
})
const TOP_ROPE = climb({
  wall: vertical,
  top: -14,
  hips: [[70, 50], [70, 40]],
  torso: -84,
  grips: LADDER,
  extra: (hip) => [{ kind: 'stick', from: [hip[0] - 1, hip[1]], to: [52, -12], width: 1.2, tone: 'sun' }],
})
const OVERHANG = climb({
  wall: (y) => 96 - (92 - y) * 0.45,
  top: 6,
  hips: [[58, 62], [54, 54]],
  torso: -72,
  grips: [[18, 30, 84, 72], [18, 10, 62, 72]],
  extra: () => [mat],
})
const SLAB = climb({
  wall: (y) => 74 + (92 - y) * 0.34,
  top: 0,
  hips: [[62, 54], [66, 46]],
  torso: -66,
  grips: [[22, 34, 84, 70], [22, 12, 58, 70]],
})
const beam: FigureProp = { kind: 'bench', points: [[40, -4], [80, -4]], width: 9 }
const hang = (arms: Limbs, legs: Limbs) =>
  pose({ view: 'front', arms, legs, anchor: ['grip', [60, 1]], props: () => [beam] })
const HANGBOARD: ExerciseFigure = [
  hang([[-94, -90], [-86, -90]], [[92, 92], [88, 88]]),
  hang([[-94, -90], [-86, -90]], [[70, 104], [110, 76]]),
]

export const ESCALADE_FIGURES: Record<string, ExerciseFigure> = {
  Bloc: BOULDER,
  'En tête': LEAD,
  Moulinette: TOP_ROPE,
  Dévers: OVERHANG,
  Dalle: SLAB,
  Poutre: HANGBOARD,
}

// ---------------------------------------------------------------------------
// Autres activités
// ---------------------------------------------------------------------------

const DANCE: ExerciseFigure = [
  pose({ view: 'front', torso: -98, arms: [[-150, -100], [30, -30]], legs: [[104, 92], [58, 128]] }),
  pose({ view: 'front', torso: -82, arms: [[150, 210], [-30, -80]], legs: [[122, 52], [76, 88]] }),
]
const gloves = (j: Joints): FigureProp[] => j.hands.map((hand): FigureProp => ({ kind: 'roller', at: hand, post: false }))
const bag = (sway: number) => (j: Joints): FigureProp[] => [
  { kind: 'stick', from: [80, -12], to: [80 + sway, 14], width: 1 },
  { kind: 'bench', points: [[80 + sway, 20], [80 + sway * 1.6, 58]], width: 15 },
  ...gloves(j),
]
const BOXING: ExerciseFigure = [box(GUARD, -84, bag(0)), box([[60, -70], [-4, -6]], -76, bag(5))]
const ballAt = (at: Point): FigureProp => ({ kind: 'ball', at })
const FOOTBALL: ExerciseFigure = [
  pose({ view: 'side', torso: -80, arms: [[40, 0], [140, 160]], legs: [[86, 92], [136, 178]], anchor: ['hip', [40, 55]], shoes: [0, 110], props: () => [ballAt([68, 85])] }),
  pose({ view: 'side', torso: -100, arms: [[150, 170], [40, 0]], legs: [[96, 94], [24, 12]], anchor: ['hip', [40, 55]], shoes: [0, -50], props: () => [ballAt([92, 44])] }),
]
const BASKETBALL: ExerciseFigure = [
  pose({ view: 'side', torso: -70, arms: both([70, -80]), legs: both([40, 112]), anchor: ['foot', [48, FOOT_Y]], shoes: [0, 0], props: (j) => [ballAt(offset(j.hands[1], 4, -5))] }),
  pose({ view: 'side', torso: -88, arms: both([-72, -66]), legs: both([92, 96]), anchor: ['foot', [48, FOOT_Y - 12]], shoes: [50, 50], props: (j) => [ballAt(offset(j.hands[1], 8, -12))] }),
]
const TENNIS: ExerciseFigure = [
  pose({ view: 'side', torso: -80, arms: [[20, -10], [170, 210]], legs: [[116, 104], [58, 92]], shoes: [10, 0], props: (j) => [{ kind: 'racket', at: j.hands[1], angle: -110 }, ballAt([48, 44])] }),
  pose({ view: 'side', torso: -76, arms: [[130, 100], [-10, -20]], legs: [[122, 116], [46, 96]], shoes: [30, 0], props: (j) => [{ kind: 'racket', at: j.hands[1], angle: -40 }, ballAt([62, 14])] }),
]
const snow: FigureProp = { kind: 'bench', points: [[-10, 66], [100, 93]], width: 4 }
const skier = (hip: Point, torso: number): FigurePose => {
  const foot: Point = [hip[0] + 2, hip[1] + 27]
  const ski = (dx: number, dy: number): FigureProp => ({
    kind: 'stick',
    from: [foot[0] - 20 + dx, foot[1] - 1 + dy],
    to: [foot[0] + 24 + dx, foot[1] + 9.5 + dy],
    width: 2,
    tone: 'sun',
  })
  const hand: Point = [hip[0] + 34, hip[1] - 6]
  return rig({
    hip,
    torso,
    hands: [hand, offset(hand, -2, 2)],
    feet: [offset(foot, 3, 0), foot],
    shoes: [14, 14],
    props: [
      snow,
      ski(0, 0),
      { kind: 'stick', from: offset(hand, 3, -2), to: [hand[0] - 34, hand[1] + 6], width: 1.2 },
    ],
  })
}
const SKI: ExerciseFigure = [skier([38, 48], -36), skier([44, 54], -22)]
const KARATE: ExerciseFigure = [
  pose({ view: 'side', arms: GUARD, legs: [[112, 98], [66, 92]], shoes: [10, 0], anchor: ['hip', [44, 56]] }),
  pose({ view: 'side', torso: -112, arms: [[60, -50], [120, 30]], legs: [[96, 92], [-14, -12]], shoes: [0, -90], anchor: ['hip', [44, 55]] }),
]
const rower = (hip: Point, torso: number, hand: Point): FigurePose =>
  rig({
    hip,
    torso,
    hands: [hand, offset(hand, 0, 1)],
    feet: [[84, 78], [84, 79]],
    shoes: [-60, -60],
    props: [
      { kind: 'bench', points: [[8, 88], [96, 88]], width: 4 },
      { kind: 'bench', points: [[hip[0] - 7, hip[1] + 9], [hip[0] + 7, hip[1] + 9]], width: 3 },
      { kind: 'stick', from: hand, to: [98, 66], width: 0.8 },
      { kind: 'wheel', at: [100, 68] },
    ],
  })
const ROWER: ExerciseFigure = [rower([64, 74], -62, [86, 62]), rower([50, 74], -106, [56, 58])]
const scooter = (push: Point): FigurePose =>
  rig({
    hip: [44, 48],
    torso: -76,
    hands: [[70, 40], [70, 41]],
    feet: [[50, 79], push],
    shoes: [0, 40],
    props: [
      { kind: 'bench', points: [[28, 85], [68, 85]], width: 3 },
      { kind: 'stick', from: [70, 86], to: [68, 40], width: 2, tone: 'sun' },
      { kind: 'stick', from: [64, 40], to: [73, 40], width: 2 },
      { kind: 'wheel', at: [26, 88] },
      { kind: 'wheel', at: [72, 88] },
    ],
  })
const SCOOTER: ExerciseFigure = [scooter([54, 86]), scooter([20, 80])]

export const AUTRE_FIGURES: Record<string, ExerciseFigure> = {
  Danse: DANCE,
  Boxe: swapped(BOXING),
  Football: swapped(FOOTBALL),
  Basket: swapped(BASKETBALL),
  Tennis: swapped(TENNIS),
  Ski: SKI,
  'Arts martiaux': swapped(KARATE),
  Rameur: ROWER,
  Trottinette: SCOOTER,
}
