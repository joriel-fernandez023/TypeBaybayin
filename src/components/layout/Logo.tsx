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
        <svg viewBox="3 3 58 58" className="h-10 w-10" fill="currentColor" aria-hidden="true">
          <path
            transform="translate(11.872 47) scale(0.047319)"
            d="M239 0Q162 0 113-47.5Q64-95 64-189Q64-246 82.5-308Q101-370 136.5-428Q172-486 222.5-532.5Q273-579 337-606.5Q401-634 477-634Q543-634 599-602.5Q655-571 697.5-518.5Q740-466 763.5-401.5Q787-337 787-270Q787-189 758.5-128.5Q730-68 680-34Q630 0 565 0Q507 0 476-20.5Q445-41 422-69Q387-40 342.5-20Q298 0 239 0M244-68Q288-68 324-84.5Q360-101 388-125.5Q416-150 436-172Q459-125 487-96.5Q515-68 558-68Q609-68 643-98.5Q677-129 693.5-176Q710-223 710-271Q710-323 693-375Q676-427 644.5-470.5Q613-514 569.5-540Q526-566 473-566Q402-566 341.5-532.5Q281-499 236-442.5Q191-386 166-317.5Q141-249 141-178Q141-130 168-99Q195-68 244-68Z"
          />
        </svg>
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
