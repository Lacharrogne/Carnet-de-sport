import type { ReactNode } from 'react'

import { errorIdFor } from '../../lib/fieldErrors'

/** Message d'erreur sous un champ. Le champ le cite par `aria-describedby`. */
export function FieldError({ id, children }: { id: string; children?: string }) {
  if (!children) return null
  return (
    <p id={id} className="mt-1.5 text-sm font-bold leading-5 text-red-700">
      {children}
    </p>
  )
}

export function RequiredMark() {
  return <span className="font-semibold text-slate-600"> (obligatoire)</span>
}

type FieldBlockProps = { id: string; error?: string; className?: string; children: ReactNode }

/** Champ et son message. `goToField(id)` l'amène sous l'en-tête fixe, encoche comprise. */
export function FieldBlock({ id, error, className = '', children }: FieldBlockProps) {
  return (
    <div id={id} className={`scroll-mt-[calc(6rem+env(safe-area-inset-top))] ${className}`}>
      {children}
      <FieldError id={errorIdFor(id)}>{error}</FieldError>
    </div>
  )
}
