import type { ReactNode } from 'react'
import { cn } from '../../lib/utils'

interface SectionHeadingProps {
  eyebrow?: string
  title: ReactNode
  description?: ReactNode
  tone?: 'light' | 'dark'
  align?: 'left' | 'center'
  className?: string
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  tone = 'light',
  align = 'left',
  className,
}: SectionHeadingProps) {
  const centered = align === 'center'
  return (
    <div className={cn(centered && 'mx-auto text-center', 'max-w-2xl', className)}>
      {eyebrow && (
        <p
          className={cn(
            'eyebrow inline-flex items-center gap-2.5',
            tone === 'dark' ? 'text-gold-light' : 'text-gold-deep',
          )}
        >
          <span className={cn('h-px w-7', tone === 'dark' ? 'bg-gold-light/70' : 'bg-gold-deep/60')} aria-hidden="true" />
          {eyebrow}
          {centered && (
            <span
              className={cn('h-px w-7', tone === 'dark' ? 'bg-gold-light/70' : 'bg-gold-deep/60')}
              aria-hidden="true"
            />
          )}
        </p>
      )}
      <h2
        className={cn(
          'font-display text-3xl font-semibold leading-[1.08] tracking-tight text-balance sm:text-4xl lg:text-[2.75rem]',
          eyebrow && 'mt-4',
          tone === 'dark' ? 'text-cream' : 'text-ink',
        )}
      >
        {title}
      </h2>
      {description && (
        <p
          className={cn(
            'mt-4 text-base leading-relaxed text-pretty sm:text-[1.05rem]',
            tone === 'dark' ? 'text-cream/70' : 'text-ink-soft',
          )}
        >
          {description}
        </p>
      )}
    </div>
  )
}
