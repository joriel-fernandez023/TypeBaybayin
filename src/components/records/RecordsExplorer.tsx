import { useState } from 'react'
import { ArrowRight, ChevronDown, Gauge, Heart, ListChecks, Target, Timer } from 'lucide-react'
import { useRecords } from '../../hooks/useRecords'
import { toBaybayin } from '../../lib/baybayin'
import {
  LANGUAGE_META,
  MODES,
  TIMER_META,
  modeMeta,
  timerLabel,
  type Language,
  type Mode,
  type TimerKey,
} from '../../lib/gameConfig'
import { bucketBest, type Attempt } from '../../lib/records'
import { cn, formatDate, formatPercent } from '../../lib/utils'
import { ButtonLink } from '../ui/Button'
import { LanguageSwitch } from '../ui/LanguageSwitch'

interface RecordsExplorerProps {
  /** Home-page preview shows a shorter list of attempts. */
  compact?: boolean
  language: Language
  onLanguageChange: (language: Language) => void
  /** Hide the built-in switch when the parent already renders one. */
  showSwitch?: boolean
}

const TAB_GLYPHS: Record<Mode, string> = {
  words: toBaybayin('ba'),
  phrases: toBaybayin('ka'),
  sentences: toBaybayin('sa'),
  paragraphs: toBaybayin('ma'),
}

function bucketHeadline(timer: TimerKey, attempts: readonly Attempt[]) {
  const best = bucketBest(attempts)
  if (timer === 'noTimer') {
    return {
      primary: { label: 'Most words', value: best.maxWords === null ? '—' : String(best.maxWords) },
      secondary: { label: 'Best accuracy', value: best.bestAccuracy === null ? '—' : formatPercent(best.bestAccuracy) },
      footnote: best.bestWps === null ? 'No rounds yet' : `Best speed ${best.bestWps.toFixed(2)} WPS`,
    }
  }
  return {
    primary: { label: 'Best accuracy', value: best.bestAccuracy === null ? '—' : formatPercent(best.bestAccuracy) },
    secondary: { label: 'Best WPS', value: best.bestWps === null ? '—' : best.bestWps.toFixed(2) },
    footnote: best.attempts === 0 ? 'No rounds yet' : `Most words in a round: ${best.maxWords}`,
  }
}

export function RecordsExplorer({
  compact = false,
  language,
  onLanguageChange,
  showSwitch = true,
}: RecordsExplorerProps) {
  const book = useRecords()
  const languageBook = book[language]
  const [mode, setMode] = useState<Mode>('words')
  const [openTimer, setOpenTimer] = useState<TimerKey | null>(null)

  const openAttempts = openTimer ? languageBook[mode][openTimer] : []
  const visibleAttempts = compact ? openAttempts.slice(0, 4) : openAttempts.slice(0, 10)
  const meta = modeMeta(language, mode)
  const languageLabel = LANGUAGE_META[language].label

  return (
    <div>
      {/* Language filter */}
      <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm font-bold text-ink">
          {languageLabel} records
          <span className="ml-2 font-normal text-ink-muted">kept separately from the other language</span>
        </p>
        {showSwitch && (
          <LanguageSwitch value={language} onChange={onLanguageChange} label="Records language" className="self-start" />
        )}
      </div>

      {/* Mode filter */}
      <div role="tablist" aria-label={`${languageLabel} game mode`} className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {MODES.map((key) => {
          const active = key === mode
          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setMode(key)
                setOpenTimer(null)
              }}
              className={cn(
                'flex items-center justify-center gap-2 rounded-2xl border-2 px-4 py-3 text-sm font-bold transition-all',
                active
                  ? 'border-ink bg-ink text-cream shadow-[3px_3px_0_0_var(--color-gold)]'
                  : 'border-line bg-cream text-ink-soft hover:border-ink hover:text-ink',
              )}
            >
              <span className="bb hidden text-base sm:inline" aria-hidden="true">
                {TAB_GLYPHS[key]}
              </span>
              {modeMeta(language, key).label}
            </button>
          )
        })}
      </div>

      <p className="mt-3 text-sm text-ink-soft">
        <span className="font-semibold text-ink">{meta.label}:</span> {meta.blurb}
      </p>

      {/* Timer record cards */}
      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        {TIMER_META.map((timer) => {
          const attempts = languageBook[mode][timer.key]
          const headline = bucketHeadline(timer.key, attempts)
          const selected = openTimer === timer.key
          return (
            <button
              key={timer.key}
              type="button"
              aria-expanded={selected}
              onClick={() => setOpenTimer(selected ? null : timer.key)}
              className={cn(
                'group relative flex flex-col rounded-2xl border-2 p-4 text-left transition-all',
                selected
                  ? 'border-ink bg-gold-pale/60 shadow-hard-sm'
                  : 'border-line bg-cream hover:-translate-y-0.5 hover:border-ink hover:shadow-hard-sm',
              )}
            >
              <span className="flex items-start justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-sm font-bold text-ink">
                  {timer.key === 'noTimer' ? (
                    <Heart className="h-4 w-4 text-clay" aria-hidden="true" />
                  ) : (
                    <Timer className="h-4 w-4 text-gold-deep" aria-hidden="true" />
                  )}
                  {timer.label}
                </span>
                <span className="rounded-full border border-ink/12 bg-parchment px-2 py-0.5 text-[0.68rem] font-bold text-ink-soft">
                  {attempts.length} {attempts.length === 1 ? 'try' : 'tries'}
                </span>
              </span>

              <span className="mt-4 block">
                <span className="block text-[0.68rem] font-bold uppercase tracking-wider text-ink-muted">
                  {headline.primary.label}
                </span>
                <span className="tabular mt-0.5 block font-display text-[1.7rem] font-semibold leading-none text-ink">
                  {headline.primary.value}
                </span>
              </span>

              <span className="mt-3 flex items-end justify-between gap-2 border-t border-dashed border-ink/15 pt-3">
                <span>
                  <span className="block text-[0.68rem] font-bold uppercase tracking-wider text-ink-muted">
                    {headline.secondary.label}
                  </span>
                  <span className="tabular block text-sm font-bold text-ink">{headline.secondary.value}</span>
                </span>
                <ChevronDown
                  aria-hidden="true"
                  className={cn('h-4 w-4 text-ink-muted transition-transform', selected && 'rotate-180 text-ink')}
                />
              </span>
              <span className="mt-2 block text-[0.72rem] text-ink-muted">{headline.footnote}</span>
            </button>
          )
        })}
      </div>

      {/* Selected bucket detail */}
      {openTimer && (
        <div className="mt-4 animate-fade-up rounded-3xl border-2 border-ink bg-cream p-5 shadow-hard-sm sm:p-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="font-display text-xl font-semibold tracking-tight text-ink">
                {meta.label} · {timerLabel(openTimer, null)}
              </h3>
              <p className="mt-0.5 text-sm text-ink-soft">
                {openAttempts.length === 0
                  ? 'No attempts recorded for this combination yet.'
                  : `Showing ${visibleAttempts.length} of ${openAttempts.length} saved ${
                      openAttempts.length === 1 ? 'attempt' : 'attempts'
                    }, newest first.`}
              </p>
            </div>
            <ButtonLink
              to={`/play?lang=${language}&mode=${mode}&timer=${openTimer}`}
              size="sm"
              variant="dark"
              className="self-start sm:self-auto"
            >
              Play this mode
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </ButtonLink>
          </div>

          {openAttempts.length === 0 ? (
            <div className="mt-5 flex items-center gap-3 rounded-2xl border border-dashed border-line bg-parchment/60 px-4 py-4 text-sm text-ink-soft">
              <ListChecks className="h-5 w-5 shrink-0 text-gold-deep" aria-hidden="true" />
              Finish a {languageLabel} round with this mode and time limit to see its accuracy, speed and attempt
              history here.
            </div>
          ) : (
            <ul className="mt-4 divide-y divide-line/70">
              {visibleAttempts.map((attempt, index) => (
                <li
                  key={attempt.id}
                  className="grid grid-cols-2 gap-x-4 gap-y-2 py-3 sm:grid-cols-[minmax(0,1.3fr)_repeat(4,minmax(0,1fr))] sm:items-center"
                >
                  <div className="col-span-2 sm:col-span-1">
                    <p className="text-sm font-bold text-ink">
                      Attempt #{openAttempts.length - index}
                      {index === 0 && (
                        <span className="ml-2 rounded-full bg-gold-pale px-2 py-0.5 text-[0.65rem] font-bold uppercase tracking-wide text-gold-deep">
                          Latest
                        </span>
                      )}
                    </p>
                    <p className="mt-0.5 text-xs text-ink-muted">
                      {LANGUAGE_META[attempt.language].label} · {formatDate(attempt.date)}
                    </p>
                  </div>
                  <div>
                    <p className="text-[0.65rem] font-bold uppercase tracking-wider text-ink-muted">Accuracy</p>
                    <p className="tabular text-sm font-bold text-ink">{formatPercent(attempt.accuracy)}</p>
                  </div>
                  <div>
                    <p className="text-[0.65rem] font-bold uppercase tracking-wider text-ink-muted">Speed</p>
                    <p className="tabular text-sm font-bold text-ink">{attempt.wps.toFixed(2)} WPS</p>
                  </div>
                  <div>
                    <p className="text-[0.65rem] font-bold uppercase tracking-wider text-ink-muted">Solved</p>
                    <p className="tabular text-sm font-bold text-ink">
                      {attempt.solvedWords} {attempt.solvedWords === 1 ? 'word' : 'words'}
                    </p>
                  </div>
                  <div>
                    <p className="text-[0.65rem] font-bold uppercase tracking-wider text-ink-muted">
                      {attempt.livesLeft !== null ? 'Lives left' : 'Timer'}
                    </p>
                    <p className="tabular inline-flex items-center gap-1.5 text-sm font-bold text-ink">
                      {attempt.livesLeft !== null ? (
                        <>
                          <Heart className="h-3.5 w-3.5 text-clay" fill="currentColor" aria-hidden="true" />
                          {attempt.livesLeft} / 5
                        </>
                      ) : (
                        <>
                          <Timer className="h-3.5 w-3.5 text-gold-deep" aria-hidden="true" />
                          {timerLabel(attempt.timerKey, attempt.durationSec)}
                        </>
                      )}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {!openTimer && (
        <p className="mt-4 flex items-center gap-2 text-sm text-ink-muted">
          <Target className="h-4 w-4 text-gold-deep" aria-hidden="true" />
          Select a timer card to see its saved {languageLabel} attempts. Every mode keeps its own record for each time
          limit.
        </p>
      )}
    </div>
  )
}

export function StatPill({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Gauge
  label: string
  value: string
}) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-line bg-cream px-4 py-3">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gold-pale text-gold-deep">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <span>
        <span className="block text-[0.68rem] font-bold uppercase tracking-wider text-ink-muted">{label}</span>
        <span className="tabular block font-display text-xl font-semibold leading-tight text-ink">{value}</span>
      </span>
    </div>
  )
}
