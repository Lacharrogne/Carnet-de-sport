import { describe, expect, it } from 'vitest'
import { diffById } from './syncDiff'

const a = { id: 'a', title: 'Course' }
const b = { id: 'b', title: 'Vélo' }
const c = { id: 'c', title: 'Yoga' }

describe('ce qui est envoyé à la base', () => {
  it('n’envoie que la séance ajoutée', () => {
    expect(diffById([a, b], [c, a, b])).toEqual({ changed: [c], removedIds: [] })
  })

  it('n’envoie que la séance modifiée', () => {
    const edited = { ...a, title: 'Footing' }
    expect(diffById([a, b], [edited, b])).toEqual({ changed: [edited], removedIds: [] })
    expect(diffById([a, b], [{ ...a }, b])).toEqual({ changed: [], removedIds: [] })
  })

  it('ne supprime que ce que la personne a enlevé, jamais une séance inconnue ici', () => {
    expect(diffById([a, b], [b])).toEqual({ changed: [], removedIds: ['a'] })
    // « c » vient d'un autre appareil : absente des deux états, elle n'est pas touchée.
    expect(diffById([a, b], [a, b]).removedIds).not.toContain('c')
    expect(diffById([], [c]).removedIds).toEqual([])
  })
})
