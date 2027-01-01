/// <reference types="vite/client" />
import { expect, it } from 'vitest'

/** Tous les textes du carnet disent « vous ». Les commentaires et les tests ne sont pas lus. */
const files = import.meta.glob(['/src/**/*.{ts,tsx}', '!/src/**/*.test.ts'], { query: '?raw', import: 'default', eager: true }) as Record<string, string>

const PRONOUNS = /(^|[^\p{L}\p{N}_$.'’{-])(tu|toi|tes|ton|ta|t[’'](as|es|en|y))(?![\p{L}\p{N}_:=(])/iu
/** Un texte ou une suite de texte qui commence par un ordre à « tu ». */
const ORDERS = /(['"`>,:]\s?)(pratique|compte|ajoute|essaie|garde|choisis|continue|reprends|lance|finis|fais|prends|vérifie|regarde|évite|termine|atteins|réessaie|planifie|cumule|varie) (au|environ|une?|la|le|les|des|du|d[’']|ta|tes|ton|ici|sur|à|encore|\d)/iu

it('ne tutoie nulle part', () => {
  expect(Object.keys(files).length).toBeGreaterThan(100)
  const found = Object.entries(files).flatMap(([path, source]) =>
    source
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .split('\n')
      .map((line) => line.replace(/(^|\s)\/\/.*/, ''))
      .filter((line) => PRONOUNS.test(line) || ORDERS.test(line))
      .map((line) => `${path} : ${line.trim()}`),
  )
  expect(found).toEqual([])
})
