import type { ExerciseFigure, FigureProp } from './figureTypes'
import { offset, pose, type Joints, type LimbAngles } from './poseBuilder'

const STAND_SIDE: readonly [LimbAngles, LimbAngles] = [[92, 90], [88, 90]]
const STAND_FRONT: readonly [LimbAngles, LimbAngles] = [[96, 90], [84, 90]]
const frontBar = (j: Joints): FigureProp[] => [{ kind: 'longbar', from: j.hands[0], to: j.hands[1] }]
const barbellIn = (j: Joints): FigureProp[] => [{ kind: 'barbell', at: j.hands[1] }]
const dumbbellIn = (j: Joints): FigureProp[] => [{ kind: 'dumbbell', at: j.hands[1] }]

// Biceps

// Curl barre, de face : les avant-bras remontent, coudes collés au corps.
const curlFront = (arms: readonly [LimbAngles, LimbAngles], props: (j: Joints) => FigureProp[]) =>
  pose({ view: 'front', arms, legs: STAND_FRONT, props })
const BARBELL_CURL: ExerciseFigure = [
  curlFront([[96, 90], [84, 90]], frontBar),
  curlFront([[94, -84, 1, 0.85], [86, -96, 1, 0.85]], frontBar),
]

// Curl haltères : un bras puis l'autre.
const alternate = (j: Joints): FigureProp[] => [
  { kind: 'dumbbell', at: j.hands[0], angle: 0 },
  { kind: 'dumbbell', at: j.hands[1], angle: 0 },
]
const DUMBBELL_CURL: ExerciseFigure = [
  curlFront([[94, -84, 1, 0.85], [84, 90]], alternate),
  curlFront([[96, 90], [86, -96, 1, 0.85]], alternate),
]

// Curl marteau, de profil : l'haltère reste vertical, pouce vers le haut.
const hammer = (arm: LimbAngles) =>
  pose({
    view: 'side',
    arms: [arm, arm],
    legs: STAND_SIDE,
    shoes: [0, 0],
    props: (j) => [{ kind: 'dumbbell', at: j.hands[1], angle: arm[1] + 90 }],
  })
const HAMMER_CURL: ExerciseFigure = [hammer([90, 90]), hammer([92, -58])]

// Curl pupitre : bras posés sur le pupitre incliné, assise.
const preacher = (arm: LimbAngles) =>
  pose({
    view: 'side',
    torso: -84,
    arms: [arm, arm],
    legs: [[2, 92], [-2, 90]],
    anchor: ['hip', [44, 66]],
    shoes: [0, 0],
    props: (j) => [
      { kind: 'bench', points: [[32, 72], [54, 72]], legs: [[[44, 72], [44, 93]]] },
      {
        kind: 'bench',
        points: [offset(j.shoulders[1], 1, 8), offset(j.elbows[1], 0, 5)],
        legs: [[offset(j.elbows[1], -4, 8), [62, 93]]],
      },
      ...barbellIn(j),
    ],
  })
const PREACHER_CURL: ExerciseFigure = [preacher([56, 64]), preacher([56, -96])]

// Curl incliné : dos sur le banc incliné, bras pendants puis fléchis.
const inclineCurl = (arm: LimbAngles) =>
  pose({
    view: 'side',
    torso: -124,
    arms: [arm, arm],
    legs: [[8, 96], [4, 94]],
    anchor: ['hip', [66, 66]],
    shoes: [0, 0],
    props: (j) => [
      {
        kind: 'bench',
        points: [offset(j.neck, -7, -2), offset(j.hip, -6, 9), offset(j.hip, 14, 9)],
        legs: [[offset(j.hip, -2, 9), [j.hip[0] - 2, 93]], [offset(j.hip, 12, 9), [j.hip[0] + 12, 93]]],
      },
      ...dumbbellIn(j),
    ],
  })
const INCLINE_CURL: ExerciseFigure = [inclineCurl([96, 94]), inclineCurl([96, -40])]

// Triceps

// Extensions à la poulie : coudes fixes, les mains descendent.
const pushdown = (arm: LimbAngles) =>
  pose({
    view: 'side',
    torso: -84,
    arms: [arm, arm],
    legs: STAND_SIDE,
    shoes: [0, 0],
    props: (j) => [
      { kind: 'cable', from: [80, 8], to: j.hands[1] },
      { kind: 'bar', from: offset(j.hands[1], -4, 0), to: offset(j.hands[1], 4, 0) },
    ],
  })
const PUSHDOWN: ExerciseFigure = [pushdown([96, -20]), pushdown([96, 84])]

// Barre au front, allongée : la barre descend vers le front, coudes fixes.
const skullCrusher = (arm: LimbAngles) =>
  pose({
    view: 'side',
    torso: 180,
    arms: [arm, arm],
    legs: [[22, 98], [18, 100]],
    anchor: ['hip', [70, 62]],
    shoes: [0, 0],
    props: (j) => [
      { kind: 'bench', points: [[28, 69], [80, 69]], legs: [[[34, 69], [34, 93]], [[74, 69], [74, 93]]] },
      ...barbellIn(j),
    ],
  })
const SKULL_CRUSHER: ExerciseFigure = [skullCrusher([-88, -90]), skullCrusher([-104, 166])]

// Extension nuque : l'haltère descend derrière la tête, coudes vers le haut.
const overheadExtension = (arm: LimbAngles) =>
  pose({ view: 'side', arms: [arm, arm], legs: STAND_SIDE, shoes: [0, 0], props: dumbbellIn })
const OVERHEAD_EXTENSION: ExerciseFigure = [
  overheadExtension([-84, -90]),
  overheadExtension([-82, 150]),
]

// Kickback : penchée, une main sur le banc, l'avant-bras part en arrière.
const kickback = (arm: LimbAngles) =>
  pose({
    view: 'side',
    torso: -12,
    arms: [[86, 90], arm],
    legs: [[90, 180, 0.95, 0.9], [96, 88]],
    shoes: [null, 0],
    anchor: ['hip', [50, 54]],
    props: (j) => [
      {
        kind: 'bench',
        points: [[24, j.knees[0][1] + 4], [84, j.knees[0][1] + 4]],
        legs: [[[30, j.knees[0][1] + 4], [30, 93]], [[78, j.knees[0][1] + 4], [78, 93]]],
      },
      ...dumbbellIn(j),
    ],
  })
const KICKBACK: ExerciseFigure = [kickback([170, 90]), kickback([170, 174])]

// Dips triceps au banc : mains derrière sur le banc, on descend les hanches.
const BENCH_EDGE: readonly [number, number] = [36, 64]
const benchDip = (arm: LimbAngles, legs: readonly [LimbAngles, LimbAngles]) =>
  pose({
    view: 'side',
    torso: -88,
    arms: [arm, arm],
    legs,
    anchor: ['hand', BENCH_EDGE],
    shoes: [-70, -70],
    props: () => [
      { kind: 'bench', points: [[10, 68], [38, 68]], legs: [[[14, 68], [14, 93]], [[34, 68], [34, 93]]] },
    ],
  })
const BENCH_DIP: ExerciseFigure = [
  benchDip([112, 112], [[2, 34], [-2, 36]]),
  benchDip([168, 62], [[20, 56], [16, 58]]),
]

export const BICEPS_FIGURES: Record<string, ExerciseFigure> = {
  'Curl barre': BARBELL_CURL,
  'Curl haltères': DUMBBELL_CURL,
  'Curl marteau': HAMMER_CURL,
  'Curl pupitre': PREACHER_CURL,
  'Curl incliné': INCLINE_CURL,
}

export const TRICEPS_FIGURES: Record<string, ExerciseFigure> = {
  'Extensions à la poulie': PUSHDOWN,
  'Barre au front': SKULL_CRUSHER,
  'Extension nuque': OVERHEAD_EXTENSION,
  Kickback: KICKBACK,
  'Dips triceps': BENCH_DIP,
}
