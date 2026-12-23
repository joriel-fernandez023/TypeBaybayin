import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, Check, CornerDownLeft, Gauge, Heart, ListChecks, Timer } from 'lucide-react'
import type { GameController } from '../../hooks/useGame'
import {
  LANGUAGE_META,
  NO_TIMER_LIVES,
  modeMeta,
  timerLabel,
  type Language,
  type Mode,
} from '../../lib/gameConfig'
import { cn, formatClock } from '../../lib/utils'
import { PlayHeader } from '../layout/PlayHeader'
import { Bb } from '../ui/BaybayinText'
import { Button } from '../ui/Button'
import { ConfirmDialog } from '../ui/ConfirmDialog'

const PLACEHOLDERS: Record<Language, Record<Mode, string>> = {
  tagalog: {
    words: 'Type the Tagalog word…',
    phrases: 'Type the Tagalog phrase…',
    sentences: 'Type the Tagalog sentence…',
    paragraphs: 'Type the Tagalog paragraph…',
  },
  english: {
    words: 'Type the English word…',
    phrases: 'Type the English phrase…',
    sentences: 'Type the English sentence…',
    paragraphs: 'Type the English paragraph…',
  },
}

const PROMPT_SIZES: Record<Mode, string> = {
  words: 'text-[2.9rem] leading-[1.55] sm:text-6xl md:text-[4.25rem]',
  phrases: 'text-[2.3rem] leading-[1.65] sm:text-5xl md:text-[3.5rem]',
  sentences: 'text-[1.8rem] leading-[1.8] sm:text-[2.5rem] md:text-[2.9rem]',
  paragraphs: 'text-[1.45rem] leading-[2] sm:text-[1.85rem] md:text-[2.1rem]',
}

function TimerRing({ progress, urgent }: { progress: number; urgent: boolean }) {
  const radius = 26
  const circumference = 2 * Math.PI * radius
  const clamped = Math.min(1, Math.max(0, progress))
  return (
    <div className={cn('relative grid h-14 w-14 shrink-0 place-items-center', urgent && 'motion-safe:animate-pulse-soft')}>
      <svg viewBox="0 0 64 64" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden="true">
        <circle cx="32" cy="32" r={radius} fill="none" stroke="currentColor" strokeWidth="5" className="text-line" />
        <circle
          cx="32"
          cy="32"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - clamped)}
          className={cn('transition-[stroke-dashoffset] duration-150 ease-linear', urgent ? 'text-clay' : 'text-gold')}
        />
      </svg>
      <Timer className={cn('h-5 w-5', urgent ? 'text-clay' : 'text-gold-deep')} aria-hidden="true" />
    </div>
  )
}

export function GameScreen({ game }: { game: GameController }) {
  const { config, item, input, feedback, lives, solvedItems, solvedWords, liveWps, remainingMs } = game
  const [confirmQuit, setConfirmQuit] = useState(false)
  const inputRef = useRef<HTMLInputElement>(null)
  const locked = feedback !== 'none'
  const itemId = item?.id ?? ''

  useEffect(() => {
    if (!locked) inputRef.current?.focus({ preventScroll: true })
  }, [locked, itemId])

  if (!config || !item) return null

  const meta = modeMeta(config.language, config.mode)
  const languageLabel = LANGUAGE_META[config.language].label
  const isNoTimer = config.durationSec === null
  const remainingSec = remainingMs === null ? null : remainingMs / 1000
  const urgent = remainingSec !== null && remainingSec <= 10
  const limitLabel = timerLabel(config.timerKey, config.durationSec)
  const progress = !isNoTimer && remainingMs !== null && config.durationSec ? remainingMs / (config.durationSec * 1000) : 0
  const centeredInput = config.mode === 'words' || config.mode === 'phrases'

  return (
    <>
      <PlayHeader status="playing" />
      <div className="relative min-h-[calc(100vh-4.5rem)] overflow-hidden">
        <div
          aria-hidden="true"
          className="dot-grid pointer-events-none absolute inset-0 opacity-50 [mask-image:radial-gradient(ellipse_at_top,black,transparent_72%)]"
        />

      <div className="relative mx-auto flex max-w-5xl flex-col px-5 pb-10 pt-4 sm:px-8 sm:pt-5">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setConfirmQuit(true)}
            className="inline-flex items-center gap-2 rounded-full border-2 border-ink/12 bg-cream px-4 py-2 text-sm font-bold text-ink-soft transition-colors hover:border-ink hover:text-ink"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Leave
          </button>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-ink/12 bg-gold-pale px-3 py-1.5 text-xs font-bold text-ink">
              {languageLabel}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-ink/12 bg-cream px-3 py-1.5 text-xs font-bold text-ink">
              <Bb latin="ka" className="text-base leading-none text-gold-deep" aria-hidden="true" />
              {meta.label}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-ink px-3 py-1.5 text-xs font-bold text-cream">
              {isNoTimer ? (
                <Heart className="h-3.5 w-3.5 text-gold-light" fill="currentColor" aria-hidden="true" />
              ) : (
                <Timer className="h-3.5 w-3.5 text-gold-light" aria-hidden="true" />
              )}
              {limitLabel}
            </span>
          </div>
        </div>

        {/* HUD */}
        <div className="mt-3 grid gap-3 sm:grid-cols-3" aria-label="Round statistics">
          <div className="flex min-h-[4.75rem] items-center gap-3.5 rounded-2xl border-2 border-ink/10 bg-cream px-4 py-2.5">
            {isNoTimer ? (
              <div
                className="flex w-24 shrink-0 items-center gap-1"
                role="img"
                aria-label={`${lives} of ${NO_TIMER_LIVES} lives left`}
              >
                {Array.from({ length: NO_TIMER_LIVES }, (_, index) => {
                  const alive = index < lives
                  return (
                    <Heart
                      key={index}
                      aria-hidden="true"
                      className={cn('h-4 w-4 shrink-0 transition-colors', alive ? 'text-clay' : 'text-line')}
                      fill={alive ? 'currentColor' : 'none'}
                      strokeWidth={2.4}
                    />
                  )
                })}
              </div>
            ) : (
              <TimerRing progress={progress} urgent={urgent} />
            )}
            <div className="min-w-0">
              <p className="text-[0.64rem] font-bold uppercase tracking-[0.14em] text-ink-muted">
                {isNoTimer ? 'Lives left' : 'Time remaining'}
              </p>
              <p
                className={cn(
                  'tabular mt-1 font-display text-[1.7rem] font-semibold leading-none',
                  isNoTimer ? 'text-ink' : urgent ? 'text-clay' : 'text-ink',
                )}
                role={isNoTimer ? undefined : 'timer'}
                aria-label={isNoTimer ? undefined : `Time remaining ${formatClock(remainingSec ?? 0)}`}
              >
                {isNoTimer ? (
                  <>
                    {lives}
                    <span className="ml-1.5 font-sans text-sm font-semibold text-ink-muted">of {NO_TIMER_LIVES}</span>
                  </>
                ) : (
                  formatClock(remainingSec ?? 0)
                )}
              </p>
              <p className="mt-1 truncate text-xs text-ink-muted">
                {isNoTimer ? 'Wrong guess = −1 life' : `Limit: ${limitLabel}`}
              </p>
            </div>
          </div>

          <div className="flex min-h-[4.75rem] items-center gap-4 rounded-2xl border-2 border-ink/10 bg-cream px-4 py-2.5">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gold-pale text-gold-deep">
              <ListChecks className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-[0.64rem] font-bold uppercase tracking-[0.14em] text-ink-muted">Words solved</p>
              <p className="tabular mt-1 font-display text-[1.7rem] font-semibold leading-none text-ink">{solvedWords}</p>
              <p className="mt-1 truncate text-xs text-ink-muted">
                {solvedItems} {meta.unit}
                {solvedItems === 1 ? '' : 's'} solved
              </p>
            </div>
          </div>

          <div className="flex min-h-[4.75rem] items-center gap-4 rounded-2xl border-2 border-ink/10 bg-cream px-4 py-2.5">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-teal-pale text-teal-deep">
              <Gauge className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="text-[0.64rem] font-bold uppercase tracking-[0.14em] text-ink-muted">Speed (live)</p>
              <p className="tabular mt-1 font-display text-[1.7rem] font-semibold leading-none text-ink">
                {liveWps.toFixed(2)}
              </p>
              <p className="mt-1 truncate text-xs text-ink-muted">words per second (WPS)</p>
            </div>
          </div>
        </div>

        {/* Prompt card */}
        <section
          aria-label={`Translate this ${meta.unit}`}
          className={cn(
            'relative mt-4 overflow-hidden rounded-[2rem] border-2 bg-cream px-5 pb-5 pt-4 shadow-hard sm:px-10 sm:pb-6 sm:pt-5',
            feedback === 'correct'
              ? 'border-teal'
              : feedback === 'wrong' || feedback === 'reveal'
                ? 'border-clay'
                : 'border-ink',
            feedback === 'wrong' && 'motion-safe:animate-shake',
          )}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="eyebrow inline-flex items-center gap-2 text-[0.66rem] text-gold-deep">
              <span className="h-px w-5 bg-gold-deep/60" aria-hidden="true" />
              Read the Baybayin
            </p>
            <p className="rounded-full border border-ink/10 bg-parchment px-3 py-1 text-[0.68rem] font-bold uppercase tracking-wider text-ink-soft">
              {item.words} {item.words === 1 ? 'word' : 'words'}
            </p>
          </div>

          <div className="flex min-h-[6.75rem] items-center justify-center py-4 sm:min-h-[8.5rem] sm:py-5">
            <p
              lang={config.language === 'english' ? 'en' : 'tl'}
              className={cn('bb bb-wrap mx-auto max-w-3xl text-center text-ink select-all', PROMPT_SIZES[config.mode])}
            >
              {item.baybayin}
            </p>
            <span className="sr-only">
              Baybayin script for {config.language === 'english' ? 'an' : 'a'} {languageLabel} {meta.unit}. Type its
              reading in Latin letters and press Enter.
            </span>
          </div>

          <div className="mx-auto flex max-w-lg items-center gap-3 text-gold" aria-hidden="true">
            <span className="h-px flex-1 bg-line" />
            <span className="h-2 w-2 rotate-45 border border-gold bg-gold/40" />
            <span className="h-px flex-1 bg-line" />
          </div>

          <form
            className="mx-auto mt-4 flex max-w-3xl flex-col gap-3 sm:flex-row sm:items-stretch"
            onSubmit={(event) => {
              event.preventDefault()
              game.submit()
            }}
          >
            <label htmlFor="answer-input" className="sr-only">
              {languageLabel} reading in Latin letters
            </label>
            <input
              ref={inputRef}
              id="answer-input"
              name="answer"
              type="text"
              value={input}
              onChange={(event) => game.handleChange(event.target.value)}
              onPaste={(event) => event.preventDefault()}
              onDrop={(event) => event.preventDefault()}
              readOnly={locked}
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              enterKeyHint="done"
              placeholder={PLACEHOLDERS[config.language][config.mode]}
              aria-describedby="answer-help"
              aria-invalid={feedback === 'wrong' || feedback === 'reveal'}
              className={cn(
                'min-w-0 flex-1 rounded-2xl border-2 bg-parchment/50 px-5 py-3.5 text-lg font-semibold tracking-wide text-ink shadow-[inset_0_2px_0_0_rgba(34,27,21,0.05)] transition-colors placeholder:font-normal placeholder:tracking-normal focus:outline-none sm:text-xl',
                centeredInput ? 'text-center' : 'text-left',
                feedback === 'wrong' || feedback === 'reveal'
                  ? 'border-clay'
                  : feedback === 'correct'
                    ? 'border-teal'
                    : 'border-ink/20 focus:border-ink',
              )}
            />
            <Button
              type="submit"
              size="lg"
              onMouseDown={(event) => event.preventDefault()}
              disabled={locked || input.trim().length === 0}
              className="shrink-0"
            >
              Check answer
              <CornerDownLeft className="h-4 w-4" aria-hidden="true" />
            </Button>
          </form>

          <div id="answer-help" className="mx-auto mt-3 min-h-[2.75rem] max-w-3xl" aria-live="polite">
            {feedback === 'correct' && (
              <p className="flex animate-pop items-center justify-center gap-2 rounded-xl bg-teal-pale px-4 py-2.5 text-center text-sm font-bold text-teal-deep">
                <Check className="h-4 w-4 shrink-0" strokeWidth={3} aria-hidden="true" />
                Tama! “{item.latin}” is correct.
              </p>
            )}
            {feedback === 'reveal' && (
              <div className="animate-pop rounded-2xl border-2 border-clay/25 bg-clay-pale px-4 py-3 text-center">
                <p className="text-sm font-bold text-clay-deep">Not quite — that costs one life.</p>
                <p className="mt-1 text-sm text-clay-deep/85">
                  The correct reading is <span className="font-bold">“{item.latin}”</span>.
                  {lives > 0 ? ` Next ${meta.unit} coming up…` : ' No lives left.'}
                </p>
              </div>
            )}
            {feedback === 'wrong' && (
              <p className="rounded-xl bg-clay-pale px-4 py-2.5 text-center text-sm font-bold text-clay-deep">
                Not quite — try again. The clock is still running.
              </p>
            )}
            {feedback === 'none' && (
              <p className="text-center text-sm text-ink-muted">
                <span className="font-semibold text-ink-soft">Press Enter to check.</span>{' '}
                {isNoTimer
                  ? 'A wrong translation costs one life.'
                  : 'Wrong guesses cost no lives here — only time and accuracy.'}
              </p>
            )}
          </div>
        </section>
      </div>

      <ConfirmDialog
        open={confirmQuit}
        title="Leave this round?"
        description="Your progress in this round will not be saved to your local records. The clock stops when you leave."
        confirmLabel="Leave round"
        cancelLabel="Keep playing"
        tone="danger"
        onConfirm={() => {
          setConfirmQuit(false)
          game.quit()
        }}
        onCancel={() => setConfirmQuit(false)}
      />
      </div>
    </>
  )
}
