/**
 * Bips du minuteur d'intervalles. Les téléphones n'autorisent le son qu'après
 * un toucher : `unlockSound` est appelé par les boutons, puis le même contexte
 * audio sert pour toute la séance.
 */
let context: AudioContext | null = null

export function unlockSound() {
  try {
    const AudioContextClass =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!context && AudioContextClass) context = new AudioContextClass()
    if (context?.state !== 'running') void context?.resume().catch(() => undefined)
  } catch {
    /* son indisponible */
  }
}

function beep(frequency: number, seconds: number, delay = 0) {
  if (!context || context.state !== 'running') return
  const start = context.currentTime + delay
  const oscillator = context.createOscillator()
  const gain = context.createGain()
  oscillator.frequency.value = frequency
  gain.gain.setValueAtTime(0.25, start)
  gain.gain.exponentialRampToValueAtTime(0.001, start + seconds)
  oscillator.connect(gain).connect(context.destination)
  oscillator.start(start)
  oscillator.stop(start + seconds)
}

export type TimerSignal = 'tick' | 'work' | 'rest' | 'done'

const VIBRATIONS: Record<TimerSignal, number | number[]> = {
  tick: 40,
  work: [250, 80, 250],
  rest: 300,
  done: [200, 100, 200, 100, 500],
}

/** Aigu pour l'effort, grave pour le repos, trois notes à la fin. */
export function playSignal(signal: TimerSignal, withSound: boolean) {
  try {
    navigator.vibrate?.(VIBRATIONS[signal])
  } catch {
    /* vibration indisponible */
  }
  if (!withSound) return
  try {
    if (signal === 'tick') beep(660, 0.12)
    if (signal === 'work') beep(1040, 0.6)
    if (signal === 'rest') beep(440, 0.6)
    if (signal === 'done') [660, 830, 1040].forEach((note, index) => beep(note, 0.5, index * 0.2))
  } catch {
    /* son indisponible */
  }
}
