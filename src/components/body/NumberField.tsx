import { useState, type ChangeEvent } from 'react'
import { formatDecimal, parseDecimal } from '../../lib/numberInput'

export type NumberFieldProps = {
  label: string
  value: number
  min?: number
  max: number
  /** Nombre entier : la base refuse une taille ou un âge à virgule. */
  whole?: boolean
  onChange: (value: number) => void
}

export function NumberField({
  label,
  value,
  min = 1,
  max,
  whole = false,
  onChange,
}: NumberFieldProps) {
  const accept = (typed: number) => Math.min(max, whole ? Math.round(typed) : typed)
  const [fieldState, setFieldState] = useState(() => ({
    inputValue: formatDecimal(value),
    syncedValue: value,
  }))

  const inputValue =
    fieldState.syncedValue === value ? fieldState.inputValue : formatDecimal(value)

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const nextValue = event.target.value

    setFieldState({
      inputValue: nextValue,
      syncedValue: value,
    })

    if (nextValue === '') {
      return
    }

    const parsedValue = parseDecimal(nextValue)

    if (parsedValue !== undefined) {
      const accepted = accept(parsedValue)
      setFieldState({ inputValue: nextValue, syncedValue: accepted })
      onChange(accepted)
    }
  }

  const handleBlur = () => {
    const parsedValue = parseDecimal(inputValue)

    if (parsedValue === undefined || parsedValue < min) {
      setFieldState({
        inputValue: formatDecimal(min),
        syncedValue: min,
      })

      onChange(min)
      return
    }

    const accepted = accept(parsedValue)
    setFieldState({
      inputValue: formatDecimal(accepted),
      syncedValue: accepted,
    })

    onChange(accepted)
  }

  return (
    <label className="block space-y-2">
      <span className="text-sm font-bold text-slate-800">
        {label}
      </span>

      <input
        type="text"
        inputMode="decimal"
        value={inputValue}
        onChange={handleChange}
        onBlur={handleBlur}
        className="pop-field"
      />
    </label>
  )
}
