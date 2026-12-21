import { describe, expect, it } from 'vitest'

import { FOOT_Y, FOREARM, THIGH, SHIN, TORSO, UPPER_ARM, pose } from './poseBuilder'

const distance = (a: readonly [number, number], b: readonly [number, number]) =>
  Math.hypot(a[0] - b[0], a[1] - b[1])

describe('pose', () => {
  const standing = pose({ view: 'side', arms: [[90, 90], [90, 90]], legs: [[90, 90], [90, 90]] })

  it('garde les longueurs du buste et des membres', () => {
    expect(distance(standing.neck, standing.hip)).toBeCloseTo(TORSO)
    const [elbow, hand] = standing.arms[1]
    expect(distance(elbow, hand)).toBeCloseTo(FOREARM)
    const [knee, foot] = standing.legs[1]
    expect(distance(standing.hip, knee)).toBeCloseTo(THIGH)
    expect(distance(knee, foot)).toBeCloseTo(SHIN)
    expect(distance(standing.arms[1][0], [standing.neck[0], standing.neck[1] + 3])).toBeCloseTo(UPPER_ARM)
  })

  it('pose le pied le plus bas au sol par défaut', () => {
    expect(standing.legs[1][1][1]).toBeCloseTo(FOOT_Y)
  })

  it('accroche le point demandé (le milieu des mains sur une barre)', () => {
    const hanging = pose({
      view: 'front',
      arms: [[-100, -95], [-80, -85]],
      legs: [[95, 90], [85, 90]],
      anchor: ['grip', [60, 10]],
    })
    const [left, right] = [hanging.arms[0][1], hanging.arms[1][1]]
    expect((left[0] + right[0]) / 2).toBeCloseTo(60)
    expect((left[1] + right[1]) / 2).toBeCloseTo(10)
  })
})
