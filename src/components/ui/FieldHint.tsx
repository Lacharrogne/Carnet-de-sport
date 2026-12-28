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
