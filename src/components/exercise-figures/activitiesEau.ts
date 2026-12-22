import type { ExerciseFigure, FigurePose, FigureProp } from './figureTypes'
import { pose, swapped, type Joints, type LimbAngles } from './poseBuilder'

/** Natation : Chloé à la surface, l'eau recouvre ce qui est dessous. */

type Limbs = readonly [LimbAngles, LimbAngles]
const water = (shift = 0, y = 60): FigureProp => ({ kind: 'water', y, from: -16, to: 124, shift })

type Swim = {
  arms: Limbs
  legs: Limbs
  torso?: number
  hip?: readonly [number, number]
  shift?: number
  props?: (joints: Joints) => FigureProp[]
}
const swim = ({ arms, legs, torso = -4, hip = [48, 64], shift = 0, props }: Swim): FigurePose =>
  pose({
    view: 'side',
    torso,
    arms,
    legs,
    anchor: ['hip', hip],
    props: (j) => [...(props?.(j) ?? []), water(shift)],
  })

const KICK_A: Limbs = [[172, 176], [186, 180]]
const KICK_B: Limbs = [[186, 180], [172, 176]]
const CRAWL: ExerciseFigure = [
  swim({ arms: [[60, 100], [-58, 14]], legs: KICK_A }),
  swim({ arms: [[-58, 14], [60, 100]], legs: KICK_B, shift: 7 }),
]
const BREASTSTROKE: ExerciseFigure = [
  swim({ arms: [[2, 2], [4, 4]], legs: [[178, 180], [180, 180]] }),
  swim({ arms: [[96, -6], [92, -2]], legs: [[128, 214], [120, 206]], torso: -24, shift: 7 }),
]
// Sur le dos, la tête à gauche : un bras passe au-dessus de l'eau.
const backstroke = (arms: Limbs, legs: Limbs, shift = 0) =>
  swim({ arms, legs, torso: 184, hip: [66, 57], shift })
const BACKSTROKE: ExerciseFigure = [
  backstroke([[10, 6], [-112, -112]], [[4, 2], [-8, 4]]),
  backstroke([[-112, -112], [10, 6]], [[-8, 4], [4, 2]], 7),
]
const BUTTERFLY: ExerciseFigure = [
  swim({ arms: [[-62, -10], [-54, -4]], legs: [[186, 170], [188, 172]], torso: -20 }),
  swim({ arms: [[120, 164], [128, 170]], legs: [[170, 194], [172, 196]], torso: 6, shift: 7 }),
]
const board = (j: Joints): FigureProp[] => [
  { kind: 'bench', points: [[j.hands[1][0] - 6, 60], [j.hands[1][0] + 10, 60]], width: 5 },
]
const KICKBOARD: ExerciseFigure = [
  swim({ arms: [[2, 0], [4, -2]], legs: [[166, 172], [190, 184]], torso: -12, props: board }),
  swim({ arms: [[2, 0], [4, -2]], legs: [[190, 184], [166, 172]], torso: -12, shift: 7, props: board }),
]
const buoy = (j: Joints): FigureProp[] => [{ kind: 'roller', at: [(j.hip[0] + j.knees[1][0]) / 2, j.hip[1] + 1], post: false }]
const STILL: Limbs = [[180, 180], [180, 180]]
const PULL_BUOY: ExerciseFigure = [
  swim({ arms: [[60, 100], [-58, 14]], legs: STILL, props: buoy }),
  swim({ arms: [[-58, 14], [60, 100]], legs: STILL, shift: 7, props: buoy }),
]
const block: FigureProp = { kind: 'bench', points: [[-4, 62], [16, 62]], legs: [[[0, 62], [0, 93]], [[12, 62], [12, 93]]], width: 6 }
const pool = (shift = 0): FigureProp => ({ kind: 'water', y: 76, from: 26, to: 116, shift })
const DIVE: ExerciseFigure = [
  pose({ view: 'side', torso: 14, arms: [[80, 90], [76, 86]], legs: [[36, 118], [32, 120]], anchor: ['foot', [8, 55]], shoes: [0, 0], props: () => [block, pool()] }),
  pose({ view: 'side', torso: 18, arms: [[20, 20], [24, 24]], legs: [[196, 198], [200, 202]], anchor: ['hip', [48, 38]], props: () => [block, pool(7)] }),
]
const inPool = (arms: Limbs, legs: Limbs, shift = 0) =>
  pose({ view: 'front', arms, legs, anchor: ['hip', [54, 66]], props: () => [water(shift, 58)] })
const AQUAGYM: ExerciseFigure = [
  inPool([[160, 200], [20, -20]], [[96, 90], [84, 90]]),
  inPool([[-140, -110], [-40, -70]], [[120, 100], [60, 80]], 7),
]

export const NATATION_FIGURES: Record<string, ExerciseFigure> = {
  Crawl: CRAWL,
  Brasse: swapped(BREASTSTROKE),
  'Dos crawlé': BACKSTROKE,
  Papillon: BUTTERFLY,
  Endurance: CRAWL,
  Fractionné: BUTTERFLY,
  'Battements planche': KICKBOARD,
  'Pull-buoy': PULL_BUOY,
  Plongeons: swapped(DIVE),
  Aquagym: AQUAGYM,
}
