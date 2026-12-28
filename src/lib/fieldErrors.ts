/** Lien entre un champ, son bloc (`FieldBlock`) et son message d'erreur. */
export const errorIdFor = (blockId: string) => `${blockId}-error`

export const invalidProps = (blockId: string, error: string | undefined) =>
  error ? { 'aria-invalid': true, 'aria-describedby': errorIdFor(blockId) } : {}

/** Place le curseur dans le champ, puis amène son bloc sous l'en-tête fixe. */
export function goToField(blockId: string, focus: () => void) {
  focus()
  document.getElementById(blockId)?.scrollIntoView({ block: 'start' })
}
