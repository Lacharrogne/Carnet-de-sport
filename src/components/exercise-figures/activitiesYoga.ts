import type { ExerciseFigure, FigurePose, Point } from './figureTypes'
import { FOOT_Y, pose, rig, swapped, type LimbAngles } from './poseBuilder'
import { FESSIERS_FIGURES } from './fessiers'

/** Yoga et mobilité : l'entrée dans la posture, puis la posture tenue. */

type Limbs = readonly [LimbAngles, LimbAngles]
const STAND: Limbs = [[92, 90], [88, 90]]
const both = (angles: LimbAngles): Limbs => [angles, angles]
const lying: readonly [number, number] = [60, 86]

const plank = (legs: Limbs) =>
  pose({ view: 'side', torso: -165, faceDown: true, arms: [[92, 90], [88, 90]], legs, anchor: ['hand', [36, FOOT_Y + 1]], shoes: [90, 90] })
const DOWN_DOG: ExerciseFigure = [
  plank([[34, 34], [33, 33]]),
  pose({ view: 'side', torso: 148, faceDown: true, arms: both([150, 150]), legs: both([60, 62]), anchor: ['foot', [90, FOOT_Y]], shoes: [180, 180] }),
]
const COBRA: ExerciseFigure = [
  pose({ view: 'side', torso: -4, arms: both([70, 10]), legs: both([180, 180]), anchor: ['hip', lying] }),
  pose({ view: 'side', torso: -52, arms: both([96, 84]), legs: both([178, 180]), anchor: ['hip', lying] }),
]
const kneel = (torso: number, arms: Limbs): FigurePose =>
  pose({ view: 'side', torso, arms, legs: both([24, 176]), anchor: ['hip', [44, 78]] })
const CHILD: ExerciseFigure = [kneel(-88, both([70, 40])), kneel(-2, both([14, 10]))]

const allFours = (curve: number, torso: number): FigurePose => {
  const base = rig({ hip: [44, 70], torso, hands: [[70, 89], [68, 89]], feet: [[28, 89], [27, 89]], elbows: [-1, -1], knees: [-1, -1] })
  const spine: Point = [(base.neck[0] + base.hip[0]) / 2, (base.neck[1] + base.hip[1]) / 2 + curve]
  return { ...base, spine }
}
const CAT_COW: ExerciseFigure = [allFours(8, -26), allFours(-9, -4)]

const LUNGE: Limbs = [[146, 146], [12, 92]]
const warrior = (arms: Limbs, legs: Limbs = LUNGE): FigurePose =>
  pose({ view: 'side', arms, legs, shoes: [20, 0], anchor: ['foot', [82, FOOT_Y]] })
const WARRIOR_1: ExerciseFigure = [warrior(both([90, 88]), [[122, 122], [58, 90]]), warrior(both([-88, -90]))]
const WARRIOR_2: ExerciseFigure = [warrior(both([90, 88]), [[122, 122], [58, 90]]), warrior([[180, 180], [0, 0]])]
const LOW_LUNGE: ExerciseFigure = [
  pose({ view: 'side', arms: both([60, 80]), torso: -72, legs: [[118, 178], [6, 92]], shoes: [180, 0] }),
  pose({ view: 'side', arms: both([-96, -100]), torso: -96, legs: [[132, 178], [2, 92]], shoes: [180, 0] }),
]
const TRIANGLE: ExerciseFigure = [
  pose({ view: 'front', arms: [[180, 180], [0, 0]], legs: [[120, 118], [60, 62]] }),
  pose({ view: 'front', torso: -28, arms: [[-88, -90], [94, 90]], legs: [[120, 118], [60, 62]] }),
]
const TREE: ExerciseFigure = [
  pose({ view: 'front', arms: [[112, -18], [68, 198]], legs: [[92, 90], [84, 90]], anchor: ['hip', [60, 54]] }),
  pose({ view: 'front', arms: [[-122, -62], [-58, -118]], legs: [[90, 90], [28, 158]], anchor: ['hip', [60, 54]] }),
]
const CHAIR: ExerciseFigure = [
  pose({ view: 'side', arms: both([88, 88]), legs: STAND, anchor: ['foot', [56, FOOT_Y]], shoes: [0, 0] }),
  pose({ view: 'side', torso: -62, arms: both([-60, -62]), legs: [[20, 108], [16, 110]], anchor: ['foot', [56, FOOT_Y]], shoes: [0, 0] }),
]
const PIGEON: ExerciseFigure = [
  pose({ view: 'side', torso: -84, arms: both([64, 96]), legs: [[176, 178], [14, 168]], anchor: ['hip', [56, 82]] }),
  pose({ view: 'side', torso: -14, arms: both([26, 12]), legs: [[176, 178], [14, 168]], anchor: ['hip', [56, 82]] }),
]
const STANDING_FOLD: ExerciseFigure = [
  pose({ view: 'side', arms: both([-88, -90]), legs: STAND, anchor: ['foot', [54, FOOT_Y]], shoes: [0, 0] }),
  pose({ view: 'side', torso: 27, arms: both([104, 92]), legs: both([86, 92]), anchor: ['foot', [54, FOOT_Y]], shoes: [0, 0] }),
]
const SEATED_FOLD: ExerciseFigure = [
  pose({ view: 'side', arms: both([-84, -88]), legs: both([1, 1]), anchor: ['hip', [38, 85]], shoes: [-80, -80] }),
  pose({ view: 'side', torso: -24, arms: both([22, 12]), legs: both([1, 1]), anchor: ['hip', [38, 85]], shoes: [-80, -80] }),
]
const twist = (arms: Limbs, torso: number) =>
  pose({ view: 'side', torso, arms, legs: [[2, 2], [-44, 78]], anchor: ['hip', [42, 84]], shoes: [-80, 0] })
const SEATED_TWIST: ExerciseFigure = [twist([[70, 40], [60, 20]], -88), twist([[130, 110], [8, -40]], -94)]
const lotus = (arms: Limbs, torsoLength: number) =>
  pose({ view: 'front', torsoLength, arms, legs: [[162, 22], [18, 158]], anchor: ['hip', [60, 80]] })
const LOTUS: ExerciseFigure = [lotus([[122, 116], [58, 64]], 25), lotus([[-124, -58], [-56, -122]], 27)]
const rest = (arms: Limbs) =>
  pose({ view: 'side', torso: 180, arms, legs: [[2, 0], [-1, 1]], anchor: ['hip', lying], shoes: [-60, -50] })
const RELAX: ExerciseFigure = [rest([[10, 6], [14, 6]]), rest([[-30, 40], [-34, 44]])]

export const YOGA_FIGURES: Record<string, ExerciseFigure> = {
  'Chien tête en bas': swapped(DOWN_DOG),
  Cobra: swapped(COBRA),
  'Posture de l’enfant': swapped(CHILD),
  'Chat-vache': swapped(CAT_COW),
  'Guerrier I': swapped(WARRIOR_1),
  'Guerrier II': swapped(WARRIOR_2),
  Triangle: swapped(TRIANGLE),
  Arbre: swapped(TREE),
  Chaise: swapped(CHAIR),
  'Fente basse': swapped(LOW_LUNGE),
  Pigeon: swapped(PIGEON),
  'Pince debout': swapped(STANDING_FOLD),
  'Pince assise': swapped(SEATED_FOLD),
  'Torsion assise': swapped(SEATED_TWIST),
  Pont: swapped(FESSIERS_FIGURES['Pont fessier']),
  Planche: [plank([[34, 34], [33, 33]]), plank([[30, 34], [29, 33]])],
  'Assise en tailleur': LOTUS,
  Relaxation: RELAX,
}
