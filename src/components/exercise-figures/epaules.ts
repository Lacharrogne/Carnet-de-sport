import type { ExerciseFigure, FigureProp } from './figureTypes'
import { offset, pose, type Joints, type LimbAngles } from './poseBuilder'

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

export const EPAULES_FIGURES: Record<string, ExerciseFigure> = {
  'Développé militaire': MILITARY_PRESS,
  'Développé Arnold': ARNOLD_PRESS,
  'Élévations latérales': LATERAL_RAISE,
  'Élévations frontales': FRONT_RAISE,
  Oiseau: REVERSE_FLY,
  'Face pull': FACE_PULL,
}
