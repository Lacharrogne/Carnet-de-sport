/**
 * Ce qui a changé entre deux états d'une liste. C'est ce calcul qui décide ce
 * qui est supprimé en base. Pur et testé.
 *
 * On compare à l'état affiché avant la modification, jamais à la base : une
 * ligne ajoutée depuis un autre appareil n'est pas « disparue », elle est
 * seulement inconnue ici, et ne doit pas être effacée.
 */
export function diffById<Item extends { id: string }>(
  previous: Item[],
  next: Item[],
): { changed: Item[]; removedIds: string[] } {
  const before = new Map(previous.map((item) => [item.id, item]))
  const keptIds = new Set(next.map((item) => item.id))

  return {
    changed: next.filter((item) => {
      const old = before.get(item.id)
      return !old || (old !== item && JSON.stringify(old) !== JSON.stringify(item))
    }),
    removedIds: previous.filter((item) => !keptIds.has(item.id)).map((item) => item.id),
  }
}
