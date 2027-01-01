import { useEffect, useId, useImperativeHandle, useRef, useState, type ReactNode, type Ref } from 'react'
import { flushSync } from 'react-dom'
import { burstFrom, isPlayfulActive } from '../../lib/playful'
import { FieldError, RequiredMark } from './FieldHint'
import { repeatTarget, shareOfValue, snapToStep, textSaysMore, valueAtShare, type SliderZone } from '../../lib/sliderValues'

/** Taille du bouton glissant, reprise par le CSS du curseur natif (`.pop-slider-input`). */
const THUMB = 32
/** Finesse de la piste quand elle est courbe : bien plus que de pixels à l'écran. */
const TRACK = 2000

type TextEntry = {
  /** Texte libre actuel (« 8-10 », « 2 min 30 »…), affiché tel quel s'il existe. */
  value: string
  onChange: (value: string) => void
  inputMode?: 'text' | 'numeric' | 'decimal'
  placeholder?: string
}

/** Ce qu'un formulaire peut demander au curseur. */
export type PopSliderHandle = {
  /** Ouvre la saisie au clavier et y place le curseur, sans faire défiler la page. */
  edit: () => void
}

export type PopSliderProps = {
  ref?: Ref<PopSliderHandle>
  label: string
  /** `null` : pas encore réglé (le curseur attend au milieu, en grisé). */
  value: number | null
  min: number
  max: number
  step: number
  /** Plus de 1 : les petites valeurs prennent plus de place sur la piste (longues plages). */
  curve?: number
  /** Position du curseur tant que la valeur n'est pas réglée. */
  restingValue?: number
  format: (value: number) => string
  onChange: (value: number) => void
  /** Ce que la valeur veut dire (« Force », « Récup longue »…). */
  zone?: (value: number) => SliderZone | null
  /** Repère « dernière fois » sur la piste ; le dépasser fait la fête. */
  marker?: { value: number; label: string } | null
  /** Saisie au clavier en touchant la valeur, pour ce que le curseur ne sait pas dire. */
  text?: TextEntry
  /** Texte quand la valeur n'est pas réglée. */
  emptyLabel?: string
  /** Petits points sur chaque cran (pour les plages courtes). */
  ticks?: boolean
  /** Boutons − et + de part et d'autre (maintenus, ils répètent). */
  stepButtons?: boolean
  /** Étiquette à la taille des autres champs du formulaire (sinon, petite, pour les listes). */
  large?: boolean
  /** Couleur de la piste quand il n'y a pas de zone à afficher. */
  tone?: (value: number) => SliderZone['tone']
  /** Contenu du bouton glissant (visage, éclair…). */
  thumb?: (value: number) => ReactNode
  required?: boolean
  /** Message affiché sous le curseur et relié à lui. */
  error?: string
}

const FILL_BY_TONE: Record<SliderZone['tone'], string> = {
  calm: 'bg-azur-300',
  mid: 'bg-azur-400',
  hot: 'bg-amber-300',
}

const CHIP_BY_TONE: Record<SliderZone['tone'], string> = {
  calm: 'bg-azur-50 text-azur-700',
  mid: 'bg-azur-100 text-azur-800',
  hot: 'bg-amber-300 text-slate-900',
}

function vibrate(duration: number) {
  if (!isPlayfulActive()) return
  try {
    navigator.vibrate?.(duration)
  } catch {
    // Certains navigateurs refusent la vibration hors geste : sans importance.
  }
}

/**
 * Curseur « Pop autocollant » : piste épaisse cernée d'encre, bouton qui
 * penche dans le sens du geste, valeur qui saute à chaque cran, bulle au-dessus
 * du doigt pendant le glissement. Sous le capot, un vrai `<input type="range">`
 * transparent : clavier, lecteur d'écran et tactile fonctionnent tels quels.
 */
export function PopSlider({
  ref,
  label,
  value,
  min,
  max,
  step,
  curve = 1,
  restingValue,
  format,
  onChange,
  zone,
  marker,
  text,
  emptyLabel = 'À régler',
  ticks = false,
  stepButtons = true,
  tone,
  thumb,
  large = false,
  required = false,
  error,
}: PopSliderProps) {
  const isSet = value !== null
  const position = snapToStep(value ?? restingValue ?? (min + max) / 2, min, max, step)
  const percent = shareOfValue(position, min, max, curve) * 100
  const currentZone = isSet && zone ? zone(position) : null

  const [dragging, setDragging] = useState(false)
  const [tilt, setTilt] = useState(0)
  const [editing, setEditing] = useState(false)
  const thumbRef = useRef<HTMLSpanElement>(null)
  const textRef = useRef<HTMLInputElement>(null)
  const valueRef = useRef<HTMLButtonElement>(null)
  const errorId = useId()
  const invalid = error ? { 'aria-invalid': true, 'aria-describedby': errorId } : {}

  // Rendu tout de suite : sur iPhone, le clavier ne s'ouvre que pendant le geste.
  useImperativeHandle(ref, () => ({
    edit: () => {
      flushSync(() => setEditing(true))
      textRef.current?.focus({ preventScroll: true })
    },
  }), [])
  const tiltTimer = useRef<number | undefined>(undefined)
  const repeatTimer = useRef<number | undefined>(undefined)
  // Valeur courante lue par la répétition des boutons (la fermeture la figerait).
  const latest = useRef(position)
  useEffect(() => {
    latest.current = position
  }, [position])

  // Le doigt peut se relever hors du curseur : on écoute toute la page.
  useEffect(() => {
    if (!dragging) return
    const stop = () => setDragging(false)
    window.addEventListener('pointerup', stop)
    window.addEventListener('pointercancel', stop)
    return () => {
      window.removeEventListener('pointerup', stop)
      window.removeEventListener('pointercancel', stop)
    }
  }, [dragging])

  useEffect(
    () => () => {
      window.clearTimeout(tiltTimer.current)
      window.clearTimeout(repeatTimer.current)
    },
    [],
  )

  const commit = (raw: number) => {
    const next = snapToStep(raw, min, max, step)
    const before = latest.current
    if (isSet && next === before) return
    latest.current = next

    // Le bouton penche dans le sens du geste, puis se redresse.
    setTilt(next > before ? 14 : next < before ? -14 : 0)
    window.clearTimeout(tiltTimer.current)
    tiltTimer.current = window.setTimeout(() => setTilt(0), 160)

    if (zone && isSet && zone(before)?.label !== zone(next)?.label) vibrate(8)
    if (marker && isSet && before <= marker.value && next > marker.value) {
      vibrate(20)
      if (thumbRef.current) burstFrom(thumbRef.current, ['💪', '🔥', '⭐'], 10)
    }
    onChange(next)
  }

  const stopRepeat = () => window.clearTimeout(repeatTimer.current)
  const startRepeat = (direction: 1 | -1) => {
    commit(latest.current + direction * step)
    const again = (delay: number, count: number) => {
      repeatTimer.current = window.setTimeout(() => {
        commit(repeatTarget(latest.current, direction, step, count, max - min))
        again(70, count + 1)
      }, delay)
    }
    again(380, 0)
  }

  const shownText = text && textSaysMore(text.value, position, format(position)) ? text.value.trim() : null
  const display = isSet || shownText ? shownText ?? format(position) : emptyLabel

  const stepButton = (direction: 1 | -1) => (
    <button
      type="button"
      aria-label={`${label}\u00a0: ${direction > 0 ? 'plus' : 'moins'}`}
      onPointerDown={(event) => {
        event.preventDefault()
        startRepeat(direction)
      }}
      onPointerUp={stopRepeat}
      onPointerLeave={stopRepeat}
      onPointerCancel={stopRepeat}
      onClick={(event) => {
        // Clavier (Entrée, Espace) : pas de pointeur, un seul cran.
        if (event.detail === 0) commit(latest.current + direction * step)
      }}
      onContextMenu={(event) => event.preventDefault()}
      className="flex h-9 w-9 shrink-0 select-none items-center justify-center rounded-full border-2 border-slate-900 bg-white text-lg font-black leading-none text-slate-900 shadow-sm transition active:translate-x-px active:translate-y-px active:bg-azur-50 active:shadow-none"
    >
      {direction > 0 ? '+' : '−'}
    </button>
  )

  return (
    <div className="pop-slider min-w-0">
      <div className="flex min-h-9 items-center justify-between gap-2">
        <span className={large ? 'text-sm font-bold text-slate-800' : 'text-xs font-bold text-slate-700'}>
          {label}
          {required ? <RequiredMark /> : null}
        </span>

        {editing && text ? (
          <input
            ref={textRef}
            autoFocus
            aria-required={required || undefined}
            {...invalid}
            value={text.value}
            inputMode={text.inputMode}
            placeholder={text.placeholder}
            enterKeyHint="done"
            onChange={(event) => text.onChange(event.target.value)}
            onBlur={() => setEditing(false)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' || event.key === 'Escape') {
                event.preventDefault()
                // Le champ disparaît : sans cela, le clavier repartirait du haut de la page.
                flushSync(() => setEditing(false))
                valueRef.current?.focus({ preventScroll: true })
              }
            }}
            aria-label={`${label} (saisie libre)`}
            className={`w-28 rounded-full border-2 ${error ? 'border-red-700' : 'border-slate-900'} bg-white px-3 py-1 text-right text-base font-black text-slate-900 outline-none focus:shadow-sm`}
          />
        ) : (
          <button
            ref={valueRef}
            type="button"
            key={display}
            aria-describedby={error ? errorId : undefined}
            disabled={!text}
            onClick={() => setEditing(true)}
            title={text ? 'Toucher pour taper la valeur' : undefined}
            className={`pop-slider-value rounded-full px-3 py-1 font-display text-lg font-bold leading-tight ${
              isSet || shownText
                ? 'bg-azur-500 text-white shadow-sm'
                : `border-2 border-dashed text-sm ${error ? 'border-red-700 text-red-700' : 'border-slate-400 text-slate-500'}`
            }`}
          >
            {display}
          </button>
        )}
      </div>

      <div className="mt-1 flex items-center gap-2">
        {stepButtons ? stepButton(-1) : null}

        <div className="relative h-11 min-w-0 flex-1">
          <div className="absolute inset-x-0 top-1/2 h-4 -translate-y-1/2 overflow-hidden rounded-full border-2 border-slate-900 bg-slate-100">
            <div
              className={`h-full rounded-full transition-[width,background-color] duration-150 ease-out ${
                isSet ? FILL_BY_TONE[currentZone?.tone ?? tone?.(position) ?? 'mid'] : 'bg-transparent'
              }`}
              style={{ width: `calc(${THUMB / 2}px + (100% - ${THUMB}px) * ${percent / 100})` }}
            />
          </div>

          {ticks && max > min
            ? Array.from({ length: Math.round((max - min) / step) + 1 }, (_, index) => {
                const tickValue = min + index * step
                const reached = isSet && tickValue <= position
                return (
                  <span
                    key={tickValue}
                    aria-hidden="true"
                    className={`pointer-events-none absolute top-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full transition-colors ${
                      reached ? 'bg-slate-900' : 'bg-slate-400'
                    }`}
                    style={{ left: `calc(${THUMB / 2}px + (100% - ${THUMB}px) * ${index / ((max - min) / step)})` }}
                  />
                )
              })
            : null}

          {marker && marker.value >= min && marker.value <= max ? (
            <span
              aria-hidden="true"
              title={marker.label}
              className="pointer-events-none absolute -top-1 flex -translate-x-1/2 flex-col items-center"
              style={{ left: `calc(${THUMB / 2}px + (100% - ${THUMB}px) * ${shareOfValue(marker.value, min, max, curve)})` }}
            >
              <span className="h-2.5 w-2.5 rotate-45 rounded-[3px] border-2 border-slate-900 bg-amber-300" />
              <span className="h-2 w-0.5 bg-slate-900" />
            </span>
          ) : null}

          <span
            ref={thumbRef}
            aria-hidden="true"
            className={`pop-slider-thumb pointer-events-none absolute top-1/2 flex items-center justify-center rounded-full border-2 border-slate-900 bg-white shadow-sm ${
              isSet ? '' : 'opacity-70'
            }`}
            data-dragging={dragging ? 'true' : undefined}
            style={{
              width: THUMB,
              height: THUMB,
              left: `calc((100% - ${THUMB}px) * ${percent / 100})`,
              transform: `translateY(-50%) rotate(${tilt}deg) scale(${dragging ? 1.15 : 1})`,
            }}
          >
            {thumb ? (
              thumb(position)
            ) : (
              <span className={`h-3 w-3 rounded-full ${isSet ? 'bg-azur-500' : 'bg-slate-300'}`} />
            )}
          </span>

          {dragging ? (
            <span
              aria-hidden="true"
              className="pop-slider-bubble pointer-events-none absolute bottom-full mb-1 whitespace-nowrap rounded-full bg-slate-900 px-2.5 py-0.5 font-display text-sm font-bold text-white"
              style={{ left: `calc(${THUMB / 2}px + (100% - ${THUMB}px) * ${percent / 100})` }}
            >
              {format(position)}
            </span>
          ) : null}

          <input
            type="range"
            min={curve === 1 ? min : 0}
            max={curve === 1 ? max : TRACK}
            step={curve === 1 ? step : 1}
            value={curve === 1 ? position : Math.round((percent / 100) * TRACK)}
            aria-label={label}
            {...invalid}
            aria-valuetext={isSet ? format(position) : emptyLabel}
            onChange={(event) => {
              const raw = Number(event.target.value)
              commit(curve === 1 ? raw : valueAtShare(raw / TRACK, min, max, curve))
            }}
            onKeyDown={(event) => {
              // Piste courbe : les flèches avancent d'un vrai cran, pas d'un point de piste.
              if (curve === 1) return
              const crans = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 10, PageDown: -10 }[event.key]
              if (crans === undefined) return
              event.preventDefault()
              commit(latest.current + crans * step)
            }}
            onPointerDown={() => {
              setDragging(true)
              // Un simple toucher sur le curseur gris valide la valeur proposée.
              if (!isSet) onChange(position)
            }}
            onPointerUp={() => setDragging(false)}
            onPointerCancel={() => setDragging(false)}
            onBlur={() => setDragging(false)}
            className="pop-slider-input absolute inset-0 m-0 h-full w-full cursor-pointer opacity-0"
          />
        </div>

        {stepButtons ? stepButton(1) : null}
      </div>

      {currentZone ? (
        <p className="mt-1 flex justify-center">
          <span
            key={currentZone.label}
            className={`pop-slider-zone rounded-full px-2.5 py-0.5 text-xs font-black ${CHIP_BY_TONE[currentZone.tone]}`}
          >
            {currentZone.label}
          </span>
        </p>
      ) : null}

      <FieldError id={errorId}>{error}</FieldError>
    </div>
  )
}
