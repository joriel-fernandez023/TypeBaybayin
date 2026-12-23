import { Fragment, type ReactNode } from 'react'
import { toBaybayin } from '../../lib/baybayin'
import { cn } from '../../lib/utils'

interface BbProps {
  /** Latin Tagalog or English text that will be converted to Modern Baybayin. */
  latin?: string
  /** Raw Baybayin already encoded (PUA glyphs or legacy Unicode samples). */
  raw?: string
  className?: string
  'aria-hidden'?: boolean | 'true' | 'false'
}

/** Renders Baybayin text with the bundled Modern Baybayin font (legacy Noto Sans Tagalog fallback). */
export function Bb({ latin, raw, className, 'aria-hidden': ariaHidden }: BbProps) {
  const text = raw ?? toBaybayin(latin ?? '')
  return (
    <span aria-hidden={ariaHidden} lang={raw ? undefined : 'tl'} className={cn('bb', className)}>
      {text}
    </span>
  )
}

function renderEmphasis(text: string, keyPrefix: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*)/g).map((chunk, index) => {
    if (chunk.startsWith('**') && chunk.endsWith('**')) {
      return (
        <strong key={`${keyPrefix}-b-${index}`} className="font-bold text-ink">
          {chunk.slice(2, -2)}
        </strong>
      )
    }
    return <Fragment key={`${keyPrefix}-t-${index}`}>{chunk}</Fragment>
  })
}

/**
 * Renders lesson prose supporting two inline marks:
 *  - {{latin}} renders the Baybayin encoding of the Latin text
 *  - {{=raw}} renders raw Baybayin characters (punctuation, chart glyphs)
 *  - **text** renders bold
 */
export function RichText({ text, className }: { text: string; className?: string }) {
  const parts = text.split(/(\{\{[^}]+\}\})/g)
  return (
    <span className={className}>
      {parts.map((part, index) => {
        if (part.startsWith('{{') && part.endsWith('}}')) {
          const inner = part.slice(2, -2)
          const key = `bb-${index}`
          if (inner.startsWith('=')) return <Bb key={key} raw={inner.slice(1)} className="text-[1.12em]" />
          return <Bb key={key} latin={inner} className="text-[1.12em] text-gold-deep" />
        }
        return <Fragment key={`p-${index}`}>{renderEmphasis(part, `e-${index}`)}</Fragment>
      })}
    </span>
  )
}
