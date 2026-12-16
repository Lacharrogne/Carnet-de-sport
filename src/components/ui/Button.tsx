import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Link } from 'react-router-dom'

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'soft'
  | 'ghost'
  | 'danger'
export type ButtonSize = 'sm' | 'md' | 'lg'

const BASE_CLASS =
  'inline-flex items-center justify-center gap-2 rounded-full text-center font-display font-semibold transition duration-150 outline-none active:translate-x-0.5 active:translate-y-0.5 active:shadow-none focus-visible:ring-4 focus-visible:ring-azur-400/30 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0'

const VARIANT_CLASS: Record<ButtonVariant, string> = {
  primary:
    'bg-azur-400 text-white shadow-md hover:-translate-y-0.5 hover:shadow-lg',
  secondary:
    'bg-white text-slate-900 shadow-sm hover:-translate-y-0.5 hover:shadow-md',
  soft: 'bg-amber-300 text-slate-900 shadow-sm hover:-translate-y-0.5 hover:shadow-md',
  ghost: 'text-slate-700 hover:bg-slate-900/5 hover:text-slate-900',
  danger:
    'bg-red-100 text-red-800 shadow-sm hover:-translate-y-0.5 hover:shadow-md',
}

const SIZE_CLASS: Record<ButtonSize, string> = {
  sm: 'px-4 py-2 text-sm',
  md: 'px-5 py-2.5 text-sm',
  lg: 'px-6 py-3',
}

type StyleProps = {
  variant?: ButtonVariant
  size?: ButtonSize
  fullWidth?: boolean
  className?: string
}

type CommonProps = StyleProps & {
  children: ReactNode
}

type ButtonAsButton = CommonProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className' | 'children'>

type ButtonAsLink = CommonProps & {
  to: string
}

export type ButtonProps = ButtonAsButton | ButtonAsLink

function buildClassName({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className = '',
}: StyleProps) {
  return [
    BASE_CLASS,
    VARIANT_CLASS[variant],
    SIZE_CLASS[size],
    fullWidth ? 'w-full' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')
}

export default function Button(props: ButtonProps) {
  if ('to' in props && props.to) {
    const { to, variant, size, fullWidth, className, children } = props

    return (
      <Link
        to={to}
        className={buildClassName({ variant, size, fullWidth, className })}
      >
        {children}
      </Link>
    )
  }

  const { variant, size, fullWidth, className, children, ...buttonProps } =
    props as ButtonAsButton

  return (
    <button
      className={buildClassName({ variant, size, fullWidth, className })}
      {...buttonProps}
    >
      {children}
    </button>
  )
}
