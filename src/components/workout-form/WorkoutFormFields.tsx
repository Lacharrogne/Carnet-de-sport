import type { ExerciseTextFieldProps } from './workoutFormHelpers'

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
