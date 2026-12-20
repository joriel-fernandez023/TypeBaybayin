import type { ComponentPropsWithRef } from 'react'
import { Link, type LinkProps } from 'react-router-dom'
import { cn } from '../../lib/utils'

export type ButtonVariant = 'primary' | 'outline' | 'dark' | 'soft' | 'ghost' | 'danger'
export type ButtonSize = 'sm' | 'md' | 'lg'

const BASE =
  'inline-flex items-center justify-center gap-2 rounded-full font-semibold leading-none transition-all duration-200 select-none disabled:opacity-40 disabled:pointer-events-none whitespace-nowrap'

const VARIANTS: Record<ButtonVariant, string> = {
  primary:
    'border-2 border-ink bg-gold text-ink shadow-[2px_2px_0_0_var(--color-ink)] hover:-translate-y-0.5 hover:shadow-[4px_4px_0_0_var(--color-ink)] active:translate-y-0 active:shadow-none',
  outline: 'border-2 border-ink bg-transparent text-ink hover:bg-ink hover:text-cream',
  dark: 'border-2 border-ink bg-ink text-cream hover:border-teal-deep hover:bg-teal-deep',
  soft: 'border-2 border-line bg-cream text-ink hover:border-ink',
  ghost: 'border-2 border-transparent bg-transparent text-ink hover:bg-ink/6',
  danger: 'border-2 border-clay-deep bg-clay text-cream hover:bg-clay-deep',
}

const SIZES: Record<ButtonSize, string> = {
  sm: 'px-4 py-2 text-sm',
  md: 'px-5 py-2.5 text-[0.95rem]',
  lg: 'px-7 py-3.5 text-base',
}

function buttonClass(variant: ButtonVariant = 'primary', size: ButtonSize = 'md', extra?: string): string {
  return cn(BASE, VARIANTS[variant], SIZES[size], extra)
}

interface ButtonProps extends ComponentPropsWithRef<'button'> {
  variant?: ButtonVariant
  size?: ButtonSize
}

export function Button({ variant = 'primary', size = 'md', className, type = 'button', ...rest }: ButtonProps) {
  return <button type={type} className={buttonClass(variant, size, className)} {...rest} />
}

interface ButtonLinkProps extends LinkProps {
  variant?: ButtonVariant
  size?: ButtonSize
}

export function ButtonLink({ variant = 'primary', size = 'md', className, ...rest }: ButtonLinkProps) {
  return <Link className={buttonClass(variant, size, className)} {...rest} />
}
