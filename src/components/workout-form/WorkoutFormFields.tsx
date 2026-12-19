import { useState } from 'react'
import {
  formatDecimal,
  parseDecimal,
  sanitizeDecimalInput,
} from '../../lib/numberInput'
import {
  type ExerciseTextFieldProps,
  type TextFieldProps,
  type TextAreaFieldProps,
  type NumberDetailFieldProps,
} from './workoutFormHelpers'

export function ExerciseTextField({
  label,
  value,
  placeholder,
  inputRef,
  onChange,
  onKeyDown,
  list,
  inputMode,
  compact = false,
}: ExerciseTextFieldProps) {
  return (
    <label className={compact ? 'block space-y-1' : 'block space-y-2'}>
      <span
        className={
          compact
            ? 'text-xs font-bold text-slate-700'
            : 'text-sm font-bold text-slate-800'
        }
      >
        {label}
      </span>

      <input
        ref={inputRef}
        value={value}
        list={list}
        inputMode={inputMode}
        enterKeyHint="next"
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={onKeyDown}
        placeholder={placeholder}
        className={`w-full border-2 border-slate-900 bg-white text-base text-slate-900 outline-none transition placeholder:text-slate-500 focus:shadow-md ${
          compact ? 'rounded-xl px-3 py-2' : 'rounded-2xl px-4 py-3'
        }`}
      />
    </label>
  )
}

export function TextField({ label, value, placeholder, onChange }: TextFieldProps) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-bold text-slate-800">{label}</span>

      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="w-full rounded-2xl border-2 border-slate-900 bg-white px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-500 focus:shadow-md"
      />
    </label>
  )
}

export function TextAreaField({
  label,
  value,
  placeholder,
  onChange,
}: TextAreaFieldProps) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-bold text-slate-800">{label}</span>

      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        rows={4}
        placeholder={placeholder}
        className="w-full resize-none rounded-2xl border-2 border-slate-900 bg-white px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-500 focus:shadow-md"
      />
    </label>
  )
}

export function NumberDetailField({
  label,
  value,
  placeholder,
  onChange,
}: NumberDetailFieldProps) {
  // Le texte tapé est conservé tel quel : sans cela, une saisie en cours
  // comme « 4, » serait réécrite en « 4 » et la virgule disparaîtrait.
  const [draft, setDraft] = useState(() => formatDecimal(value))

  // Réalignement quand la valeur change à l'extérieur (remise à zéro du
  // formulaire, changement de sport). Ajustement pendant le rendu — le patron
  // recommandé par React, plutôt qu'un effet qui déclencherait un second rendu.
  const [lastValue, setLastValue] = useState(value)
  if (value !== lastValue) {
    setLastValue(value)
    setDraft(formatDecimal(value))
  }

  return (
    <label className="block space-y-2">
      <span className="text-sm font-bold text-slate-800">{label}</span>

      <input
        type="text"
        inputMode="decimal"
        value={draft}
        onChange={(event) => {
          const next = sanitizeDecimalInput(event.target.value)
          setDraft(next)
          onChange(parseDecimal(next))
        }}
        placeholder={placeholder}
        className="w-full rounded-2xl border-2 border-slate-900 bg-white px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-500 focus:shadow-md"
      />
    </label>
  )
}
