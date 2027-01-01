/// <reference types="node" />
import { readdirSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

import { findLooseSpaces } from './frenchSpaces'

// `playful/` : code commun aux 4 dépôts. `programText` : texte enregistré puis relu. `offlineList` : message technique.
const files = (readdirSync('src', { recursive: true }) as string[])
  .map((name) => `src/${name.replaceAll('\\', '/')}`)
  .filter((name) => /\.tsx?$/.test(name) && !/\.test\.|playful|frenchSpaces|programText|offlineList/.test(name))

/** Débuts de notes enregistrés avec la séance : les changer séparerait les anciennes des nouvelles. */
const isSaved = (text: string) => /`(Objectif prévu|Détail) :/.test(text)

describe('espaces insécables', () => {
  it('repère un signe qui peut passer seul à la ligne', () => {
    const find = (code: string) => findLooseSpaces('x.tsx', code).length
    expect(find("const a = 'Déjà un compte ?'")).toBe(1)
    expect(find('const a = <p>{prix} €, « Avis »\n ?</p>')).toBe(4)
    expect(find("const a = b ? 'Oui\\u00a0!' : 'https://x.fr'")).toBe(0)
    expect(find('const a = <p className="a :b">Prix&nbsp;: 3</p>')).toBe(0)
  })

  it('utilise une espace insécable avant ? ! : ; € » et après «', () => {
    const loose = files.flatMap((name) =>
      findLooseSpaces(name, readFileSync(name, 'utf8')).filter((item) => !isSaved(item.text)).map((item) => `${name}:${item.line} ${item.text}`),
    )
    expect(loose, 'écrire &nbsp; dans le JSX, \\u00a0 dans une chaîne').toEqual([])
  })
})
