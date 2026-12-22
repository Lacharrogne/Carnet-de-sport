import type { ExerciseFigure, FigureProp } from './figureTypes'
import { FOOT_Y, offset, pose, type Joints, type LimbAngles } from './poseBuilder'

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


// Curl concentré : assise, le coude calé contre l'intérieur de la cuisse.
const concentration = (forearm: number) =>
  pose({
    view: 'side',
    torso: -58,
    arms: [[60, 80, 0.7, 0.7], [84, forearm]],
    legs: [[-4, 94], [0, 90]],
    anchor: ['hip', [42, 70]],
    shoes: [0, 0],
    props: (j) => [
      { kind: 'bench', points: [[28, 76], [52, 76]], legs: [[[40, 76], [40, 93]]] },
      { kind: 'dumbbell', at: j.hands[1] },
    ],
  })
const CONCENTRATION_CURL: ExerciseFigure = [concentration(92), concentration(-84)]

// Curl à la poulie, de profil : le câble part du bas, devant soi.
const cableCurl = (arm: LimbAngles) =>
  pose({
    view: 'side',
    arms: [arm, arm],
    legs: STAND_SIDE,
    shoes: [0, 0],
    props: (j) => [
      { kind: 'cable', from: [j.hip[0] + 30, 86], to: j.hands[1] },
      { kind: 'bar', from: offset(j.hands[1], 0, -4), to: offset(j.hands[1], 0, 4) },
    ],
  })
const CABLE_CURL: ExerciseFigure = [cableCurl([92, 82]), cableCurl([92, -60])]

// Curl araignée : à plat ventre sur le banc incliné, bras pendants.
const spider = (forearm: number) =>
  pose({
    view: 'side',
    torso: -34,
    faceDown: true,
    arms: [[92, forearm], [88, forearm]],
    legs: [[100, 84], [96, 86]],
    anchor: ['foot', [30, FOOT_Y]],
    shoes: [0, 0],
    props: (j) => [
      { kind: 'bench', points: [offset(j.hip, 5, 8), offset(j.neck, 4, 8)], legs: [[offset(j.hip, 8, 8), [j.hip[0] + 8, 93]]] },
      { kind: 'dumbbell', at: j.hands[1] },
    ],
  })
const SPIDER_CURL: ExerciseFigure = [spider(92), spider(-60)]

// Curl inversé, de profil : prise par-dessus, la barre monte vers les épaules.
const reverseCurl = (arm: LimbAngles) =>
  pose({ view: 'side', arms: [arm, arm], legs: STAND_SIDE, shoes: [0, 0], props: barbellIn })
const REVERSE_CURL: ExerciseFigure = [reverseCurl([92, 88]), reverseCurl([92, -62])]

// Curl poignets : avant-bras posés sur les cuisses, seuls les poignets bougent.
const wristCurl = (bar: readonly [number, number]) =>
  pose({
    view: 'side',
    torso: -66,
    arms: [[72, 4, 0.9], [70, 2, 0.9]],
    legs: [[2, 94], [-2, 90]],
    anchor: ['hip', [40, 68]],
    shoes: [0, 0],
    props: (j) => [
      { kind: 'bench', points: [[26, 74], [50, 74]], legs: [[[38, 74], [38, 93]]] },
      { kind: 'barbell', at: offset(j.hands[1], bar[0], bar[1]) },
    ],
  })
const WRIST_CURL: ExerciseFigure = [wristCurl([3, 5]), wristCurl([4, -4])]

// Extension nuque à la poulie : dos à la poulie, les bras se tendent devant.
const overheadCable = (arm: LimbAngles) =>
  pose({
    view: 'side',
    torso: -62,
    arms: [arm, arm],
    legs: [[70, 96], [104, 84]],
    shoes: [0, 0],
    props: (j) => [
      { kind: 'cable', from: [j.hip[0] - 26, 62], to: j.hands[1] },
      { kind: 'bar', from: offset(j.hands[1], 0, -4), to: offset(j.hands[1], 0, 4) },
    ],
  })
const OVERHEAD_CABLE_EXTENSION: ExerciseFigure = [overheadCable([-66, 176]), overheadCable([-40, -36])]

// Pompes diamant : mains rapprochées sous la poitrine, coudes le long du corps.
const DIAMOND_FEET: readonly [number, number] = [100, FOOT_Y]
const diamond = (torso: number, arm: LimbAngles, leg: number) =>
  pose({
    view: 'side',
    torso,
    faceDown: true,
    arms: [arm, arm],
    legs: [[leg, leg], [leg, leg]],
    anchor: ['foot', DIAMOND_FEET],
    shoes: [80, 80],
  })
const DIAMOND_PUSH_UP: ExerciseFigure = [
  diamond(-160, [96, 94], 20),
  diamond(-172, [26, 150, 1, 0.9], 9),
]

// Développé couché prise serrée : coudes le long du corps à la descente.
const closeGrip = (arm: LimbAngles) =>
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
// Barre à la poitrine d'abord : au repos, la carte se distingue de « Barre au front ».
const CLOSE_GRIP_BENCH: ExerciseFigure = [closeGrip([64, -76]), closeGrip([-88, -90])]

export const BICEPS_FIGURES: Record<string, ExerciseFigure> = {
  'Curl barre': BARBELL_CURL,
  'Curl haltères': DUMBBELL_CURL,
  'Curl marteau': HAMMER_CURL,
  'Curl pupitre': PREACHER_CURL,
  'Curl incliné': INCLINE_CURL,
  'Curl concentré': CONCENTRATION_CURL,
  'Curl à la poulie': CABLE_CURL,
  'Curl araignée': SPIDER_CURL,
  'Curl inversé': REVERSE_CURL,
  'Curl poignets': WRIST_CURL,
}

export const TRICEPS_FIGURES: Record<string, ExerciseFigure> = {
  'Extensions à la poulie': PUSHDOWN,
  'Barre au front': SKULL_CRUSHER,
  'Extension nuque': OVERHEAD_EXTENSION,
  Kickback: KICKBACK,
  'Dips triceps': BENCH_DIP,
  'Extension nuque à la poulie': OVERHEAD_CABLE_EXTENSION,
  'Pompes diamant': DIAMOND_PUSH_UP,
  'Développé couché prise serrée': CLOSE_GRIP_BENCH,
}
