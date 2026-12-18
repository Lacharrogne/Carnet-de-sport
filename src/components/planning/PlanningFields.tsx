import { type KeyboardEvent } from 'react'
import { sanitizeDecimalInput } from '../../lib/numberInput'
import { type TextFieldProps } from './planningHelpers'

export function TextField({
  label,
  value,
  placeholder,
  onChange,
  type = 'text',
}: TextFieldProps) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-bold text-slate-800">{label}</span>

      <input
        type="text"
        // Pas de `type="number"` : il refuse la virgule, que produit pourtant
        // le pavé numérique d'un clavier français. `inputMode` conserve le
        // clavier numérique sur mobile.
        inputMode={type === 'number' ? 'decimal' : undefined}
        value={value}
        onChange={(event) =>
          onChange(
            type === 'number'
              ? sanitizeDecimalInput(event.target.value)
              : event.target.value,
          )
        }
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
}: {
  label: string
  value: string
  placeholder: string
  onChange: (value: string) => void
}) {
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

export function ExerciseTextField({
  label,
  value,
  placeholder,
  inputRef,
  onChange,
  onKeyDown,
  list,
}: {
  label: string
  value: string
  placeholder: string
  inputRef: (node: HTMLInputElement | null) => void
  onChange: (value: string) => void
  onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void
  list?: string
}) {
  return (
    <label className="block space-y-2">
      <span className="text-sm font-bold text-slate-800">{label}</span>

      <input
        ref={inputRef}
        value={value}
        list={list}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={onKeyDown}
        placeholder={placeholder}
        className="w-full rounded-2xl border-2 border-slate-900 bg-white px-4 py-3 text-slate-900 outline-none transition placeholder:text-slate-500 focus:shadow-md"
      />
    </label>
  )
}
