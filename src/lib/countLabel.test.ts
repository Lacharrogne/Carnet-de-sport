import { describe, expect, it } from 'vitest'

import { countLabel } from './countLabel'

describe('accord avec un nombre', () => {
  it.each([[0, '0 série'], [1, '1 série'], [1.5, '1.5 série'], [2, '2 séries'], [12, '12 séries']])('%d', (count, text) =>
    expect(countLabel(count, 'série')).toBe(text),
  )
})
