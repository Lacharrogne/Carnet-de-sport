import { add, direction, scale } from './figureGeometry'
import type { ExerciseFigure, FigurePose, FigureProp, Point } from './figureTypes'
import { middle, pose, rig, swapped, type Joints, type LimbAngles } from './poseBuilder'

/** Course, trail, marche, randonnée, vélo et VTT. */

type Legs = readonly [LimbAngles, LimbAngles]
const flip = ([far, near]: Legs): Legs => [near, far]

type Stride = {
  legs: Legs
  arms: Legs
  torso?: number
  shoes?: readonly [number | null, number | null]
  props?: (joints: Joints) => FigureProp[]
}

/** Une foulée puis l'autre : bras et jambes échangent leur place. */
function stride({ legs, arms, torso = -84, shoes, props }: Stride): ExerciseFigure {
  const step = (swap: boolean): FigurePose =>
    pose({
      view: 'side',
      torso,
      legs: swap ? flip(legs) : legs,
      arms: swap ? flip(arms) : arms,
      shoes: shoes && (swap ? [shoes[1], shoes[0]] : shoes),
      props,
    })
  return [step(false), step(true)]
}

const RUN_ARMS: Legs = [[60, -40], [132, 30]]
const RUN_LEGS: Legs = [[118, 172], [44, 98]]
const RUN_SHOES = [100, 0] as const
const WALK_ARMS: Legs = [[72, 50], [112, 92]]
const WALK_LEGS: Legs = [[112, 104], [68, 84]]
const WALK_SHOES = [30, -8] as const

const FOOTING = stride({ legs: RUN_LEGS, arms: RUN_ARMS, shoes: RUN_SHOES })
const LONG_RUN = stride({ legs: [[112, 150], [58, 94]], arms: [[70, -20], [120, 40]], torso: -87, shoes: [70, 0] })
const SPRINT = stride({ legs: [[132, 186], [8, 96]], arms: [[30, -70], [158, 60]], torso: -68, shoes: [110, 0] })
const THRESHOLD = stride({ legs: [[126, 176], [28, 98]], arms: [[48, -52], [140, 40]], torso: -77, shoes: [100, 0] })
const HIGH_KNEES = stride({ legs: [[92, 90], [-4, 96]], arms: [[40, -60], [130, 40]], torso: -90, shoes: [0, 20] })

// Pentes : une ligne épaisse sous les pieds, montante ou descendante vers la droite.
const UP: FigureProp = { kind: 'bench', points: [[8, 93], [104, 62]], width: 4 }
const DOWN: FigureProp = { kind: 'bench', points: [[12, 60], [108, 93]], width: 4 }
const upY = (x: number) => 93 - ((x - 8) * 31) / 96 - 7.5
const downY = (x: number) => 60 + ((x - 12) * 33) / 96 - 7.5

/** Sur une pente : les deux pieds suivent la ligne, un appui puis l'autre. */
function slope(up: boolean, options: { run?: boolean; pack?: boolean; poles?: boolean } = {}): ExerciseFigure {
  const y = up ? upY : downY
  const lean = up ? (options.run ? -66 : -70) : -96
  const frame = (swap: boolean): FigurePose => {
    const hip: Point = [56, y(56) - (options.run ? 29 : 32)]
    const front: Point = [up ? 70 : 72, y(up ? 70 : 72)]
    const back: Point = options.run ? [38, y(38) - 9] : [44, y(44)]
    const neck = add(hip, scale(direction(lean), 26))
    const reachOut: Point = add(neck, [options.poles ? 20 : 13, options.poles ? 12 : 8])
    const tuck: Point = add(neck, [options.poles ? 8 : -11, 18])
    const props: FigureProp[] = [up ? UP : DOWN]
    if (options.pack) props.push(packOn(hip, neck, lean))
    if (options.poles) {
      props.push({ kind: 'stick', from: add(reachOut, [-1, -3]), to: [reachOut[0] + 6, y(reachOut[0] + 6) + 4] })
      props.push({ kind: 'stick', from: add(tuck, [1, -3]), to: [tuck[0] - 16, y(tuck[0] - 16) + 4] })
    }
    return rig({
      hip,
      torso: lean,
      hands: swap ? [tuck, reachOut] : [reachOut, tuck],
      feet: swap ? [front, back] : [back, front],
      shoes: swap ? [up ? -18 : 18, up ? 30 : 40] : [up ? 30 : 40, up ? -18 : 18],
      props,
    })
  }
  return [frame(false), frame(true)]
}

const packOn = (hip: Point, neck: Point, torso: number): FigureProp => ({
  kind: 'pack',
  at: add(middle(hip, neck), scale(direction(torso - 90), 12)),
  angle: torso,
})

const pack = (torso: number) => (j: Joints): FigureProp[] => [packOn(j.hip, j.neck, torso)]
const poles = (torso?: number) => (j: Joints): FigureProp[] => [
  ...(torso === undefined ? [] : pack(torso)(j)),
  { kind: 'stick', from: add(j.hands[0], [1, -3]), to: [j.hands[0][0] - 12, 92] },
  { kind: 'stick', from: add(j.hands[1], [1, -3]), to: [j.hands[1][0] - 12, 92] },
]

// Escaliers : trois marches, un pied par marche.
const STAIRS: FigureProp = {
  kind: 'bench',
  points: [[22, 91], [46, 91], [46, 78], [68, 78], [68, 65], [96, 65], [96, 91]],
  width: 4,
}
const CLIMB_STAIRS: ExerciseFigure = [
  rig({ hip: [46, 49], torso: -74, hands: [[66, 38], [40, 46]], feet: [[38, 84], [58, 71]], shoes: [20, 0], props: [STAIRS] }),
  rig({ hip: [60, 38], torso: -74, hands: [[54, 34], [78, 26]], feet: [[80, 58], [56, 71]], shoes: [0, 20], props: [STAIRS] }),
]

// Tapis : une bande au ras du sol et un montant devant.
const treadmill = (): FigureProp[] => [
  { kind: 'bench', points: [[-34, 91], [34, 91]], width: 4 },
  { kind: 'stick', from: [34, 90], to: [40, 46], width: 2.5 },
  { kind: 'stick', from: [40, 46], to: [30, 48], width: 2.5 },
]
const onTreadmill = (legs: Legs, arms: Legs) =>
  pose({ view: 'side', torso: -86, legs, arms, anchor: ['hip', [0, 50]], shoes: [20, 0], props: treadmill })
const TREADMILL: ExerciseFigure = [
  onTreadmill(WALK_LEGS, WALK_ARMS),
  onTreadmill(flip(WALK_LEGS), flip(WALK_ARMS)),
]

// Sommet : debout sur la crête, bras levés.
const PEAK: FigureProp = { kind: 'bench', points: [[12, 93], [46, 70], [74, 70], [108, 93]], width: 4 }
const SUMMIT: ExerciseFigure = [
  pose({ view: 'front', arms: [[118, 60], [62, 120]], legs: [[96, 90], [84, 90]], anchor: ['foot', [64, 63]], props: () => [PEAK] }),
  pose({ view: 'front', arms: [[-128, -118], [-52, -62]], legs: [[102, 92], [78, 88]], anchor: ['foot', [66, 63]], props: () => [PEAK] }),
]

// ---------------------------------------------------------------------------
// Vélo
// ---------------------------------------------------------------------------

const REAR: Point = [26, 78]
const FRONT: Point = [78, 78]
const CRANK: Point = [50, 78]
const SEAT: Point = [42, 52]
const BAR: Point = [70, 47]

type Ride = {
  hip?: Point
  torso?: number
  hands?: Point
  /** Inclinaison du vélo, en degrés (négatif : ça monte). */
  tilt?: number
  /** Décollage du sol, pour les sauts. */
  lift?: number
  /** Angle de la pédale proche. */
  pedal: number
  ground?: FigureProp[]
}

function turn(point: Point, degrees: number, lift = 0): Point {
  const [cx, cy] = [52, 91]
  const [x, y] = [point[0] - cx, point[1] - cy]
  const [cos, sin] = direction(degrees)
  return [cx + x * cos - y * sin, cy + x * sin + y * cos - lift]
}

function ride({ hip = [41, 47], torso = -48, hands = [70, 45], tilt = 0, lift = 0, pedal, ground = [] }: Ride): FigurePose {
  const at = (point: Point) => turn(point, tilt, lift)
  const near = add(CRANK, scale(direction(pedal), 6))
  const far = add(CRANK, scale(direction(pedal + 180), 6))
  return rig({
    hip: at(hip),
    torso: torso + tilt,
    hands: [at(hands), at(add(hands, [1, 1]))],
    feet: [at(add(far, [-1, -4])), at(add(near, [-1, -4]))],
    shoes: [tilt, tilt],
    props: [
      ...ground,
      {
        kind: 'bike',
        rear: at(REAR),
        front: at(FRONT),
        crank: at(CRANK),
        seat: at(SEAT),
        bar: at(BAR),
        pedal: at(near),
        spin: pedal / 2,
      },
    ],
  })
}

const spin = (options: Omit<Ride, 'pedal'> = {}, from = 70): ExerciseFigure => [
  ride({ ...options, pedal: from }),
  ride({ ...options, pedal: from + 180 }),
]
const LIFT = 14
const bikeSlope = (degrees: number): FigureProp => ({
  kind: 'bench',
  points: [turn([4, 96], degrees, LIFT), turn([100, 96], degrees, LIFT)],
  width: 4,
})
const STANDING: Pick<Ride, 'hip' | 'torso'> = { hip: [50, 42], torso: -56 }

const RIDE = spin()
const BIKE_CLIMB = spin({ tilt: -14, torso: -42, lift: LIFT, ground: [bikeSlope(-14)] }, 40)
const BIKE_DESCENT = spin({ tilt: 14, hip: [32, 44], torso: -30, lift: LIFT, ground: [bikeSlope(14)] }, 0)
const OUT_OF_SADDLE: ExerciseFigure = [
  ride({ ...STANDING, pedal: 80 }),
  ride({ ...STANDING, hip: [48, 44], torso: -52, pedal: 260 }),
]
const BIKE_SPRINT = spin({ torso: -26, hands: [72, 48] }, 20)
const BIKE_CADENCE: ExerciseFigure = [ride({ torso: -56, pedal: 0 }), ride({ torso: -56, pedal: 120 })]
const trainer: FigureProp[] = [
  { kind: 'bench', points: [[12, 91], [40, 91]], width: 4 },
  { kind: 'stick', from: [26, 78], to: [16, 90], width: 3 },
  { kind: 'stick', from: [26, 78], to: [36, 90], width: 3 },
]
const HOME_TRAINER = spin({ torso: -60, ground: trainer }, 45)
const roots: FigureProp[] = [{ kind: 'bench', points: [[2, 93], [22, 91], [40, 94], [60, 91], [80, 94], [104, 91]], width: 3 }]
const TRAIL_RIDE: ExerciseFigure = [
  ride({ ...STANDING, pedal: 0, tilt: -4, lift: 2, ground: roots }),
  ride({ ...STANDING, hip: [47, 45], pedal: 0, tilt: 4, lift: 2, ground: roots }),
]
const BIKE_JUMP: ExerciseFigure = [
  ride({ hip: [42, 46], torso: -44, pedal: 0 }),
  ride({ hip: [40, 40], torso: -40, pedal: 0, tilt: -16, lift: 22 }),
]

export const COURSE_FIGURES: Record<string, ExerciseFigure> = {
  Footing: FOOTING,
  'Sortie longue': LONG_RUN,
  Fractionné: SPRINT,
  'Allure seuil': THRESHOLD,
  Côtes: slope(true, { run: true }),
  Gammes: HIGH_KNEES,
}

export const TRAIL_FIGURES: Record<string, ExerciseFigure> = {
  'Sortie longue': stride({ legs: RUN_LEGS, arms: RUN_ARMS, shoes: RUN_SHOES, torso: -82, props: pack(-82) }),
  Montées: slope(true, { run: true, pack: true }),
  Descentes: slope(false, { run: true, pack: true }),
  Fractionné: SPRINT,
  Escaliers: CLIMB_STAIRS,
  'Avec bâtons': slope(true, { poles: true, pack: true }),
}

export const MARCHE_FIGURES: Record<string, ExerciseFigure> = {
  Balade: stride({ legs: WALK_LEGS, arms: [[84, 78], [100, 94]], torso: -90, shoes: WALK_SHOES }),
  'Marche rapide': stride({ legs: [[120, 112], [58, 82]], arms: [[54, -30], [130, 40]], torso: -82, shoes: WALK_SHOES }),
  'Marche nordique': stride({ legs: [[116, 108], [62, 84]], arms: [[50, 20], [104, 80]], torso: -80, shoes: WALK_SHOES, props: poles() }),
  'En côte': slope(true),
  Escaliers: CLIMB_STAIRS,
  'Sur tapis': TREADMILL,
}

export const RANDONNEE_FIGURES: Record<string, ExerciseFigure> = {
  'Avec sac à dos': stride({ legs: WALK_LEGS, arms: WALK_ARMS, torso: -84, shoes: WALK_SHOES, props: pack(-84) }),
  'Avec bâtons': stride({ legs: WALK_LEGS, arms: [[50, 20], [104, 80]], torso: -82, shoes: WALK_SHOES, props: poles(-82) }),
  Montées: slope(true, { pack: true }),
  Descentes: slope(false, { pack: true }),
  Sommet: swapped(SUMMIT),
  'Sans sac': stride({ legs: WALK_LEGS, arms: WALK_ARMS, torso: -88, shoes: WALK_SHOES }),
}

export const VELO_FIGURES: Record<string, ExerciseFigure> = {
  Endurance: RIDE,
  Côtes: BIKE_CLIMB,
  Fractionné: BIKE_SPRINT,
  Danseuse: OUT_OF_SADDLE,
  Vélocité: BIKE_CADENCE,
  'Home trainer': HOME_TRAINER,
}

export const VTT_FIGURES: Record<string, ExerciseFigure> = {
  Sentiers: TRAIL_RIDE,
  Montées: BIKE_CLIMB,
  Descentes: BIKE_DESCENT,
  Sauts: swapped(BIKE_JUMP),
  Danseuse: OUT_OF_SADDLE,
  Fractionné: BIKE_SPRINT,
}

/** Repris par le HIIT. */
export const SPRINT_FIGURE = SPRINT
export const HIGH_KNEES_FIGURE = HIGH_KNEES
