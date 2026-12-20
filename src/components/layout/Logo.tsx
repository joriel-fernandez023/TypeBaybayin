import { Link } from 'react-router-dom'

interface LogoProps {
  onClick?: () => void
  tone?: 'light' | 'dark'
}

/** TypeBaybayin brand mark: a Baybayin "ba" seal beside the wordmark. Links to the home section. */
export function Logo({ onClick, tone = 'light' }: LogoProps) {
  const onDark = tone === 'dark'
  return (
    <Link
      to="/#home"
      onClick={onClick}
      aria-label="TypeBaybayin — back to the home section"
      className="group inline-flex shrink-0 items-center gap-3"
    >
      <span
        className={
          onDark
            ? 'relative grid h-11 w-11 place-items-center rounded-[14px] border-2 border-gold-light/70 bg-cream text-ink transition-transform duration-300 group-hover:-rotate-6'
            : 'relative grid h-11 w-11 place-items-center rounded-[14px] border-2 border-ink bg-ink text-gold-light shadow-[2px_2px_0_0_var(--color-gold)] transition-transform duration-300 group-hover:-rotate-6'
        }
      >
        <span className="bb -mt-0.5 text-[1.75rem] leading-none" aria-hidden="true">
          ᜊ
        </span>
        <span
          className={
            onDark
              ? 'absolute -right-1 -bottom-1 h-3 w-3 rounded-full border-2 border-ink bg-gold-light'
              : 'absolute -right-1 -bottom-1 h-3 w-3 rounded-full border-2 border-ink bg-gold'
          }
          aria-hidden="true"
        />
      </span>
      <span
        className={
          onDark
            ? 'font-display text-[1.45rem] font-semibold leading-none tracking-tight text-cream'
            : 'font-display text-[1.45rem] font-semibold leading-none tracking-tight text-ink'
        }
      >
        Type
        <span className={onDark ? 'italic text-gold-light' : 'italic text-gold-deep'}>Baybayin</span>
      </span>
    </Link>
  )
}
