type Props<T extends string | number> = {
  legend: string
  name: string
  value: T
  choices: { value: T; label: string }[]
  onChange: (value: T) => void
  help?: string
  columns?: string
}

/** Un choix parmi quelques-uns, au toucher. Vrais boutons radio pour le clavier et la voix. */
export function PillChoice<T extends string | number>({
  legend, name, value, choices, onChange, help, columns = 'grid-cols-2 sm:grid-cols-4',
}: Props<T>) {
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-bold text-slate-800">{legend}</legend>
      <div className={`grid gap-2 ${columns}`}>
        {choices.map((choice) => (
          <label
            key={choice.value}
            className={`pop-choice flex cursor-pointer items-center justify-center px-3 py-3 text-center text-sm has-focus-visible:ring-4 has-focus-visible:ring-azur-400/40 ${choice.value === value ? 'is-active' : ''}`}
          >
            <input
              type="radio"
              name={name}
              checked={choice.value === value}
              onChange={() => onChange(choice.value)}
              className="sr-only"
            />
            {choice.label}
          </label>
        ))}
      </div>
      {help ? <p className="mt-2 text-sm text-slate-600">{help}</p> : null}
    </fieldset>
  )
}
