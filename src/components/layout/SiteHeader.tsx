import type { ReactNode } from 'react'
import { cn } from '../../lib/utils'
import { Logo } from './Logo'

interface SiteHeaderProps {
  /** Page-specific controls laid out on the top row beside the logo. */
  children?: ReactNode
  /** Optional second row under the top row (used for compact mobile tabs and menus). */
  below?: ReactNode
  belowClassName?: string
  onLogoClick?: () => void
}

/**
 * Shared sticky header shell. Every page fills it with its own controls:
 * the home page shows section links, Play shows its setup steps, Lessons shows
 * progress and practice, Practice shows a way back, and Records shows clear-all.
 */
export function SiteHeader({ children, below, belowClassName, onLogoClick }: SiteHeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-parchment/88 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex h-[4.5rem] items-center justify-between gap-3">
          <Logo onClick={onLogoClick} />
          {children}
        </div>
        {below ? (
          <div className={cn('border-t border-line/70 pb-3.5 pt-3', belowClassName)}>{below}</div>
        ) : null}
      </div>
    </header>
  )
}
