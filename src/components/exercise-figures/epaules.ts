import type { ExerciseFigure, FigureProp } from './figureTypes'
import { FOOT_Y, offset, pose, type Joints, type LimbAngles } from './poseBuilder'

const STAND_SIDE: readonly [LimbAngles, LimbAngles] = [[92, 90], [88, 90]]
const STAND_FRONT: readonly [LimbAngles, LimbAngles] = [[96, 90], [84, 90]]

const twoDumbbells = (angle?: number) => (j: Joints): FigureProp[] => [
  { kind: 'dumbbell', at: j.hands[0], angle },
  { kind: 'dumbbell', at: j.hands[1], angle },
]
const frontBar = (j: Joints): FigureProp[] => [{ kind: 'longbar', from: j.hands[0], to: j.hands[1] }]

const standingFront = (arms: readonly [LimbAngles, LimbAngles], props: (j: Joints) => FigureProp[]) =>
  pose({ view: 'front', arms, legs: STAND_FRONT, props })

// Développé militaire, de face : la barre part des épaules et monte bras tendus.
const MILITARY_PRESS: ExerciseFigure = [
  standingFront([[118, -96], [62, -84]], frontBar),
  standingFront([[-100, -92], [-80, -88]], frontBar),
]

// Développé Arnold : haltères devant le visage, puis bras tendus en tournant.
const ARNOLD_PRESS: ExerciseFigure = [
  standingFront([[98, -72, 0.6], [82, -108, 0.6]], twoDumbbells(90)),
  standingFront([[-102, -92], [-78, -88]], twoDumbbells(0)),
]

// Élévations latérales : les bras montent sur les côtés jusqu'aux épaules.
const LATERAL_RAISE: ExerciseFigure = [
  standingFront([[100, 94], [80, 86]], twoDumbbells()),
  standingFront([[184, 178], [-4, 2]], twoDumbbells()),
]

// Élévations frontales, de profil : les bras montent devant soi.
const frontRaise = (arm: LimbAngles) =>
  pose({ view: 'side', arms: [arm, arm], legs: STAND_SIDE, shoes: [0, 0], props: (j) => [{ kind: 'dumbbell', at: j.hands[1] }] })
const FRONT_RAISE: ExerciseFigure = [frontRaise([88, 90]), frontRaise([-2, -4])]

// Oiseau, de face et penchée : les bras s'ouvrent comme des ailes.
const reverseFly = (arms: readonly [LimbAngles, LimbAngles]) =>
  pose({
    view: 'front',
    torsoLength: 17,
    arms,
    legs: [[100, 86], [80, 94]],
    props: twoDumbbells(),
  })
const REVERSE_FLY: ExerciseFigure = [
  reverseFly([[100, 78], [80, 102]]),
  reverseFly([[176, 182], [4, -2]]),
]

// Face pull, de profil : la corde vient vers le visage, coudes hauts.
const facePull = (arm: LimbAngles) =>
  pose({
    view: 'side',
    arms: [arm, arm],
    legs: [[96, 92], [80, 90]],
    shoes: [0, 0],
    props: (j) => [
      { kind: 'cable', from: [96, 24], to: j.hands[1] },
      { kind: 'bar', from: offset(j.hands[1], 0, -3), to: offset(j.hands[1], 0, 3) },
    ],
  })
const FACE_PULL: ExerciseFigure = [facePull([-14, -14]), facePull([196, -40])]


const SEATED_FRONT: readonly [LimbAngles, LimbAngles] = [[120, 94, 0.55], [60, 86, 0.55]]
const seatedFront = (arms: readonly [LimbAngles, LimbAngles], props: (j: Joints) => FigureProp[]) =>
  pose({
    view: 'front',
    arms,
    legs: SEATED_FRONT,
    anchor: ['hip', [60, 64]],
    props: (j) => [{ kind: 'bench', points: [[46, 68], [74, 68]], legs: [[[60, 68], [60, 93]]] }, ...props(j)],
  })

// Développé haltères assis : des épaules jusqu'au-dessus de la tête.
const SEATED_DUMBBELL_PRESS: ExerciseFigure = [
  seatedFront([[118, -96], [62, -84]], twoDumbbells(0)),
  seatedFront([[-102, -92], [-78, -88]], twoDumbbells(0)),
]

// Développé épaules à la machine, de profil : dos calé, les poignées montent.
const machinePress = (arm: LimbAngles) =>
  pose({
    view: 'side',
    torso: -94,
    arms: [arm, arm],
    legs: [[4, 92], [0, 90]],
    anchor: ['hip', [44, 64]],
    shoes: [0, 0],
    props: (j) => [
      { kind: 'bench', points: [offset(j.neck, -8, -6), offset(j.hip, -8, 6), offset(j.hip, 14, 6)], legs: [[offset(j.hip, 2, 6), [j.hip[0] + 2, 93]]] },
      { kind: 'bar', from: offset(j.hands[1], -4, 0), to: offset(j.hands[1], 4, 0) },
    ],
  })
const MACHINE_SHOULDER_PRESS: ExerciseFigure = [machinePress([112, -78]), machinePress([-84, -88])]

// Élévation latérale à la poulie : un bras, le câble passe devant le corps.
const cableLateral = (arm: LimbAngles) =>
  pose({
    view: 'front',
    arms: [[96, 90], arm],
    legs: STAND_FRONT,
    props: (j) => [
      { kind: 'cable', from: [j.hip[0] - 30, 86], to: j.hands[1] },
      { kind: 'bar', from: offset(j.hands[1], -3, 0), to: offset(j.hands[1], 3, 0) },
    ],
  })
const CABLE_LATERAL_RAISE: ExerciseFigure = [cableLateral([100, 112]), cableLateral([-4, 2])]

// Oiseau à la machine, assise : les bras s'ouvrent vers l'arrière.
const REVERSE_PEC_DECK: ExerciseFigure = [
  seatedFront([[96, 84, 0.5], [84, 96, 0.5]], (j) => [
    { kind: 'bar', from: offset(j.hands[0], 0, -4), to: offset(j.hands[0], 0, 4) },
    { kind: 'bar', from: offset(j.hands[1], 0, -4), to: offset(j.hands[1], 0, 4) },
  ]),
  seatedFront([[180, 180], [0, 0]], (j) => [
    { kind: 'bar', from: offset(j.hands[0], 0, -4), to: offset(j.hands[0], 0, 4) },
    { kind: 'bar', from: offset(j.hands[1], 0, -4), to: offset(j.hands[1], 0, 4) },
  ]),
]

// Tirage menton : la barre monte le long du corps, coudes plus hauts que les mains.
const UPRIGHT_ROW: ExerciseFigure = [
  standingFront([[96, 90], [84, 90]], frontBar),
  standingFront([[194, 52], [-14, 128]], frontBar),
]

// Pompes piquées : en V inversé, la tête descend entre les mains.
const PIKE_HANDS: readonly [number, number] = [40, FOOT_Y + 1]
const pike = (torso: number, arm: LimbAngles, leg: number) =>
  pose({ view: 'side', torso, faceDown: true, arms: [arm, arm], legs: [[leg, leg], [leg - 2, leg - 2]], anchor: ['hand', PIKE_HANDS], shoes: [90, 90] })
const PIKE_PUSH_UP: ExerciseFigure = [pike(150, [120, 120], 76), pike(140, [145, 85], 80)]

// Pompes en poirier, contre le mur : on descend la tête vers le sol.
const HANDS_ON_FLOOR: readonly [number, number] = [56, FOOT_Y + 1]
const handstand = (arm: LimbAngles) =>
  pose({
    view: 'side',
    torso: 90,
    arms: [arm, arm],
    legs: [[-92, -90], [-88, -90]],
    anchor: ['hand', HANDS_ON_FLOOR],
    props: (j) => [{ kind: 'bench', points: [[j.feet[0][0] + 7, Math.min(j.feet[0][1], j.feet[1][1]) - 4], [j.feet[0][0] + 7, 93]], width: 4 }],
  })
const HANDSTAND_PUSH_UP: ExerciseFigure = [handstand([90, 90]), handstand([50, 112])]

export const EPAULES_FIGURES: Record<string, ExerciseFigure> = {
  'Développé militaire': MILITARY_PRESS,
  'Développé Arnold': ARNOLD_PRESS,
  'Élévations latérales': LATERAL_RAISE,
  'Élévations frontales': FRONT_RAISE,
  Oiseau: REVERSE_FLY,
  'Face pull': FACE_PULL,
  'Développé haltères assis': SEATED_DUMBBELL_PRESS,
  'Développé épaules machine': MACHINE_SHOULDER_PRESS,
  'Élévations latérales à la poulie': CABLE_LATERAL_RAISE,
  'Oiseau à la machine': REVERSE_PEC_DECK,
  'Tirage menton': UPRIGHT_ROW,
  'Pompes piquées': PIKE_PUSH_UP,
  'Pompes en poirier': HANDSTAND_PUSH_UP,
}
