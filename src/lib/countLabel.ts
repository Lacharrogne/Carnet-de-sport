/** « 1 série », « 4 séries ». Zéro reste au singulier, comme en français. */
export function countLabel(count: number, word: string): string {
  return `${count} ${word}${Math.abs(count) >= 2 && !word.endsWith('s') ? 's' : ''}`
}
