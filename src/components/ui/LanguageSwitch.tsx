import { LANGUAGES, LANGUAGE_META, type Language } from '../../lib/gameConfig'
import { cn } from '../../lib/utils'

interface LanguageSwitchProps {
  value: Language
  onChange: (language: Language) => void
  label?: string
  className?: string
}

/** Compact Tagalog / English selector used by Play, Practice and Records. */
export function LanguageSwitch({
  value,
  onChange,
  label = 'Vocabulary language',
  className,
}: LanguageSwitchProps) {
  return (
    <div
      role="group"
      aria-label={label}
      className={cn('inline-flex shrink-0 rounded-full border-2 border-ink/12 bg-cream p-1', className)}
    >
      {LANGUAGES.map((language) => {
        const active = language === value
        return (
          <button
            key={language}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(language)}
            className={cn(
              'rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-deep',
              active ? 'bg-ink text-cream' : 'text-ink-soft hover:bg-parchment hover:text-ink',
            )}
          >
            {LANGUAGE_META[language].label}
          </button>
        )
      })}
    </div>
  )
}
