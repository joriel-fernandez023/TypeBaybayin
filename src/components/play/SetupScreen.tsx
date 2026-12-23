import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  CornerDownLeft,
  Gauge,
  Heart,
  Target,
  Timer,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  CUSTOM_DEFAULT_SEC,
  CUSTOM_MAX_SEC,
  CUSTOM_MIN_SEC,
  LANGUAGE_META,
  MODES,
  NO_TIMER_LIVES,
  TIMER_BY_KEY,
  TIMER_META,
  modeMeta,
  timerLabel,
  type GameConfig,
  type Language,
  type Mode,
  type TimerKey,
} from '../../lib/gameConfig'
import { cn, formatDurationLabel } from '../../lib/utils'
import { PlayHeader, type PlayStep } from '../layout/PlayHeader'
import { Bb } from '../ui/BaybayinText'
import { Button } from '../ui/Button'
import { LanguageSwitch } from '../ui/LanguageSwitch'

interface SetupScreenProps {
  initial: Partial<GameConfig> | null
  onStart: (config: GameConfig) => void
}

type Step = PlayStep

const CUSTOM_PRESETS = [45, 90, 180, 300]

const INSTRUCTIONS = [
  {
    icon: BookOpen,
    title: 'Read the Baybayin',
    body: 'Each prompt is a Tagalog or English word, phrase, sentence or paragraph written in Baybayin. Read it glyph by glyph, sounding out every syllable.',
  },
  {
    icon: CornerDownLeft,
    title: 'Type the reading, then press Enter',
    body: 'Translate the prompt into Tagalog or English using Latin letters. Capitalisation and punctuation are ignored. Every vowel is graded strictly — e is never accepted for i, and o is never accepted for u — and D and R are separate too.',
  },
  {
    icon: Target,
    title: 'Type carefully for accuracy',
    body: 'Every correct keystroke counts as clean; a wrong letter or a backspace counts as an error. Accuracy is the share of your keystrokes that were clean.',
  },
  {
    icon: Gauge,
    title: 'Keep a steady pace for speed',
    body: 'A correct answer moves you straight to the next prompt. Speed is measured in words solved per second (WPS), so a clean rhythm beats frantic typing.',
  },
] as const

function stepFor(initial: Partial<GameConfig> | null): Step {
  if (initial?.mode) return 3
  if (initial?.timerKey) return 2
  return 1
}

function splitDuration(total: number): { minutes: string; seconds: string } {
  return { minutes: String(Math.floor(total / 60)), seconds: String(total % 60) }
}

export function SetupScreen({ initial, onStart }: SetupScreenProps) {
  const [language, setLanguage] = useState<Language>(initial?.language ?? 'tagalog')
  const [mode, setMode] = useState<Mode | null>(initial?.mode ?? null)
  const [timerKey, setTimerKey] = useState<TimerKey | null>(initial?.timerKey ?? null)
  const [step, setStep] = useState<Step>(() => stepFor(initial))
  const seed =
    initial?.timerKey === 'custom' && initial.durationSec
      ? splitDuration(initial.durationSec)
      : splitDuration(CUSTOM_DEFAULT_SEC)
  const [minutes, setMinutes] = useState(seed.minutes)
  const [seconds, setSeconds] = useState(seed.seconds)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const previousStep = useRef<Step>(step)

  // Each new step starts at the top of the page and moves focus to its heading.
  useEffect(() => {
    if (previousStep.current === step) return
    previousStep.current = step
    window.scrollTo({ top: 0, behavior: 'smooth' })
    headingRef.current?.focus({ preventScroll: true })
  }, [step])

  const mins = Number.parseInt(minutes === '' ? '0' : minutes, 10)
  const secs = Number.parseInt(seconds === '' ? '0' : seconds, 10)
  const intsValid = Number.isFinite(mins) && Number.isFinite(secs) && secs >= 0 && secs < 60
  const customTotal = intsValid ? mins * 60 + secs : Number.NaN
  let customError: string | null = null
  if (!intsValid) customError = 'Seconds must be between 0 and 59.'
  else if (customTotal < CUSTOM_MIN_SEC) customError = `The minimum is ${CUSTOM_MIN_SEC} seconds.`
  else if (customTotal > CUSTOM_MAX_SEC) customError = 'The maximum is 30 minutes (1800 seconds).'

  const customReady = timerKey === 'custom' && customError === null
  const timerChosen = timerKey !== null && (timerKey !== 'custom' || customReady)
  const canStart = mode !== null && timerChosen

  let durationSec: number | null = null
  if (timerKey === 'noTimer') durationSec = null
  else if (timerKey === 'custom') durationSec = customReady ? customTotal : null
  else if (timerKey) durationSec = TIMER_BY_KEY[timerKey].seconds

  const selectedTimerLabel =
    timerKey === null
      ? null
      : timerKey === 'custom'
        ? customReady
          ? timerLabel('custom', customTotal)
          : 'Custom time'
        : TIMER_BY_KEY[timerKey].label

  function digitsOnly(value: string, maxLength: number): string {
    return value.replace(/\D/g, '').slice(0, maxLength)
  }

  function applyPreset(total: number) {
    const parts = splitDuration(total)
    setMinutes(parts.minutes)
    setSeconds(parts.seconds)
    setTimerKey('custom')
  }

  function goToStep(next: Step) {
    // Every step is reachable at any time; Start Game still requires both a mode and a timer.
    setStep(next)
  }

  function handleStart() {
    if (!canStart || !mode || !timerKey) return
    onStart({ language, mode, timerKey, durationSec })
  }

  return (
    <>
      <PlayHeader step={step} modeChosen={mode !== null} timerChosen={timerChosen} onSelectStep={goToStep} />

      <div className="relative mx-auto max-w-5xl px-5 pb-12 pt-10 sm:px-8 sm:pb-16 sm:pt-14">
        {/* Page header */}
        <div className="max-w-3xl">
          <p className="eyebrow inline-flex items-center gap-2.5 text-gold-deep">
            <span className="h-px w-7 bg-gold-deep/60" aria-hidden="true" />
            Game setup
          </p>
          <h1 className="mt-4 font-display text-4xl font-semibold leading-[1.02] tracking-[-0.03em] text-ink text-balance sm:text-5xl lg:text-[3.4rem]">
            <em className="italic text-gold-deep">Play</em>
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-ink-soft sm:text-[1.05rem]">
            Learn how a round works, pick a play mode, and set a time limit — three quick steps before the clock starts.
            Use the steps in the header to move between them at any time.
          </p>
        </div>

        {/* Step panel */}
        <section
          key={step}
          aria-labelledby="play-step-heading"
          className="mt-8 animate-fade-up rounded-[2rem] border-2 border-ink/10 bg-cream/70 p-5 sm:p-8"
        >
          {step === 1 && (
            <>
              <h2
                ref={headingRef}
                id="play-step-heading"
                tabIndex={-1}
                className="font-display text-2xl font-semibold tracking-tight text-ink focus:outline-none sm:text-3xl"
              >
                General Instruction
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-soft sm:text-base">
                How a round works, from the first glyph to the final score.
              </p>

              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {INSTRUCTIONS.map((item, index) => (
                  <article key={item.title} className="flex flex-col rounded-2xl border-2 border-ink/10 bg-cream p-4 sm:p-5">
                    <div className="flex items-center justify-between gap-3">
                      <span className="grid h-10 w-10 place-items-center rounded-xl bg-gold-pale text-gold-deep">
                        <item.icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <span className="font-display text-lg font-semibold italic text-gold-deep">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                    </div>
                    <h3 className="mt-3.5 font-display text-xl font-semibold leading-tight tracking-tight text-ink">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{item.body}</p>
                  </article>
                ))}
              </div>

              <div className="mt-4 grid gap-4 rounded-2xl border-2 border-ink/10 bg-parchment/60 p-4 sm:grid-cols-2 sm:p-5">
                <div className="flex items-start gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-gold-pale text-gold-deep">
                    <Timer className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <p className="text-sm leading-relaxed text-ink-soft">
                    <span className="block font-bold text-ink">Timed rounds</span>
                    The round ends when the clock reaches zero. Answer as many prompts as you can before time runs out.
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-clay-pale text-clay">
                    <Heart className="h-5 w-5" fill="currentColor" aria-hidden="true" />
                  </span>
                  <p className="text-sm leading-relaxed text-ink-soft">
                    <span className="block font-bold text-ink">No Timer</span>
                    You get {NO_TIMER_LIVES} lives. A wrong answer reveals the reading and costs one life; the round ends
                    when all lives are gone.
                  </p>
                </div>
              </div>

              <p className="mt-4 text-sm text-ink-soft">
                New to the script?{' '}
                <Link
                  to="/lessons/the-chart"
                  className="font-bold text-gold-deep underline decoration-gold/50 underline-offset-4 hover:decoration-gold-deep"
                >
                  Review the chart and rules first
                </Link>
                .
              </p>
            </>
          )}

          {step === 2 && (
            <>
              <h2
                ref={headingRef}
                id="play-step-heading"
                tabIndex={-1}
                className="font-display text-2xl font-semibold tracking-tight text-ink focus:outline-none sm:text-3xl"
              >
                Play Mode
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-soft sm:text-base">
                What will you read? Pick a vocabulary language and the size of text for this round.
              </p>

              <div className="mt-6 flex flex-col gap-3 rounded-2xl border-2 border-ink/10 bg-parchment/60 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-bold text-ink">Vocabulary language</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-ink-soft">
                    {LANGUAGE_META[language].description} English rounds are saved in a separate record book from
                    Tagalog.
                  </p>
                </div>
                <LanguageSwitch value={language} onChange={setLanguage} className="self-start sm:self-auto" />
              </div>

              <div role="radiogroup" aria-labelledby="play-step-heading" className="mt-4 grid gap-4 sm:grid-cols-2">
                {MODES.map((key, index) => {
                  const meta = modeMeta(language, key)
                  const selected = mode === key
                  return (
                    <button
                      key={key}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setMode(key)}
                      className={cn(
                        'group relative flex min-w-0 flex-col rounded-3xl border-2 p-5 text-left transition-all duration-200 sm:p-6',
                        selected
                          ? 'border-ink bg-ink text-cream shadow-[5px_5px_0_0_var(--color-gold)]'
                          : 'border-ink/12 bg-cream hover:-translate-y-0.5 hover:border-ink hover:shadow-hard-sm',
                      )}
                    >
                      <span className="flex items-start justify-between gap-3">
                        <span className="flex items-center gap-3">
                          <span
                            className={cn(
                              'grid h-12 w-12 place-items-center rounded-2xl border text-3xl leading-none',
                              selected
                                ? 'border-gold-light/40 bg-cream/10 text-gold-light'
                                : 'border-line bg-parchment text-ink',
                            )}
                          >
                            <Bb latin={meta.sampleGlyph} className="text-[1.6rem] leading-none" />
                          </span>
                          <span>
                            <span
                              className={cn(
                                'block text-[0.68rem] font-bold uppercase tracking-[0.16em]',
                                selected ? 'text-gold-light' : 'text-gold-deep',
                              )}
                            >
                              Mode {String(index + 1).padStart(2, '0')}
                            </span>
                            <span className="mt-1 block font-display text-[1.6rem] font-semibold leading-none tracking-tight">
                              {meta.label}
                            </span>
                          </span>
                        </span>
                        <span
                          aria-hidden="true"
                          className={cn(
                            'grid h-6 w-6 shrink-0 place-items-center rounded-full border-2 transition-colors',
                            selected ? 'border-gold bg-gold text-ink' : 'border-ink/25 text-transparent',
                          )}
                        >
                          <Check className="h-3.5 w-3.5" strokeWidth={3} />
                        </span>
                      </span>

                      <span
                        className={cn('mt-4 block text-sm leading-relaxed', selected ? 'text-cream/75' : 'text-ink-soft')}
                      >
                        {meta.blurb}
                      </span>

                      <span
                        className={cn(
                          'mt-4 flex flex-wrap items-center gap-x-2 gap-y-1.5 border-t border-dashed pt-3 text-xs font-semibold',
                          selected ? 'border-cream/15 text-cream/60' : 'border-ink/12 text-ink-muted',
                        )}
                      >
                        <span className="uppercase tracking-wider">Example</span>
                        <span className={selected ? 'text-cream/85' : 'text-ink-soft'}>“{meta.sampleLatin}”</span>
                        <span aria-hidden="true">·</span>
                        <Bb
                          latin={meta.sampleLatin}
                          className={cn(
                            'min-w-0 max-w-full whitespace-normal break-words text-base',
                            selected && 'text-gold-light',
                          )}
                        />
                      </span>
                    </button>
                  )
                })}
              </div>
            </>
          )}

          {step === 3 && (
            <>
              <h2
                ref={headingRef}
                id="play-step-heading"
                tabIndex={-1}
                className="font-display text-2xl font-semibold tracking-tight text-ink focus:outline-none sm:text-3xl"
              >
                Time Limit
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-soft sm:text-base">
                How does the round end? Choose a preset, set your own time, or play with five lives.
              </p>

              <div className="mt-6 space-y-4">
                {mode === null && (
                  <div className="flex flex-col gap-3 rounded-2xl border-2 border-dashed border-gold-deep/35 bg-gold-pale/45 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm leading-relaxed text-ink-soft">
                      <span className="font-bold text-ink">No play mode yet.</span> You can pick your time limit now —
                      Start Game unlocks once a play mode is chosen too.
                    </p>
                    <Button
                      variant="soft"
                      size="sm"
                      onClick={() => goToStep(2)}
                      className="shrink-0 self-start sm:self-auto"
                    >
                      Pick a play mode
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Button>
                  </div>
                )}

                <div
                  role="radiogroup"
                  aria-labelledby="play-step-heading"
                  className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5"
                >
                {TIMER_META.map((timer) => {
                  const selected = timerKey === timer.key
                  return (
                    <button
                      key={timer.key}
                      type="button"
                      role="radio"
                      aria-checked={selected}
                      onClick={() => setTimerKey(timer.key)}
                      className={cn(
                        'group flex flex-col rounded-2xl border-2 p-4 text-left transition-all duration-200',
                        selected
                          ? 'border-ink bg-gold-pale/70 shadow-hard-sm'
                          : 'border-ink/12 bg-cream hover:-translate-y-0.5 hover:border-ink hover:shadow-hard-sm',
                      )}
                    >
                      <span className="flex items-center justify-between">
                        <span
                          className={cn(
                            'grid h-9 w-9 place-items-center rounded-xl border',
                            selected ? 'border-ink bg-gold text-ink' : 'border-line bg-parchment text-ink-soft',
                          )}
                        >
                          {timer.key === 'noTimer' ? (
                            <Heart className="h-4 w-4 text-clay" fill="currentColor" aria-hidden="true" />
                          ) : (
                            <Timer className="h-4 w-4 text-gold-deep" aria-hidden="true" />
                          )}
                        </span>
                        <span
                          aria-hidden="true"
                          className={cn(
                            'grid h-5 w-5 place-items-center rounded-full border-2 transition-colors',
                            selected ? 'border-ink bg-ink text-gold-light' : 'border-ink/25 text-transparent',
                          )}
                        >
                          <Check className="h-3 w-3" strokeWidth={3} />
                        </span>
                      </span>
                      <span className="mt-4 block font-display text-[1.35rem] font-semibold leading-tight tracking-tight text-ink">
                        {timer.label}
                      </span>
                      <span className="mt-1 block text-xs leading-relaxed text-ink-soft">{timer.blurb}</span>
                      {timer.key === 'noTimer' && (
                        <span className="mt-3 flex items-center gap-1" aria-label={`${NO_TIMER_LIVES} lives`}>
                          {Array.from({ length: NO_TIMER_LIVES }, (_, index) => (
                            <Heart
                              key={index}
                              className="h-3.5 w-3.5 text-clay"
                              fill="currentColor"
                              aria-hidden="true"
                            />
                          ))}
                        </span>
                      )}
                    </button>
                  )
                })}
                </div>
              </div>

              {/* Custom time controls */}
              {timerKey === 'custom' && (
                <div className="mt-4 animate-fade-up rounded-2xl border-2 border-ink bg-cream p-4 shadow-hard-sm sm:p-5">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                    <div>
                      <p className="text-sm font-bold text-ink">Set your own time limit</p>
                      <p className="mt-0.5 text-xs text-ink-soft">
                        Anything from {CUSTOM_MIN_SEC} seconds to 30 minutes.
                      </p>
                      <div className="mt-3 flex items-end gap-2">
                        <label className="block">
                          <span className="mb-1 block text-[0.68rem] font-bold uppercase tracking-wider text-ink-muted">
                            Minutes
                          </span>
                          <input
                            type="text"
                            inputMode="numeric"
                            autoComplete="off"
                            value={minutes}
                            onChange={(event) => setMinutes(digitsOnly(event.target.value, 2))}
                            aria-label="Custom time limit in minutes"
                            aria-invalid={customError !== null}
                            className="tabular w-20 rounded-xl border-2 border-ink/20 bg-parchment/60 px-3 py-2.5 text-center text-xl font-bold text-ink focus:border-ink focus:outline-none"
                          />
                        </label>
                        <span className="pb-2.5 font-display text-xl font-semibold text-ink-muted" aria-hidden="true">
                          :
                        </span>
                        <label className="block">
                          <span className="mb-1 block text-[0.68rem] font-bold uppercase tracking-wider text-ink-muted">
                            Seconds
                          </span>
                          <input
                            type="text"
                            inputMode="numeric"
                            autoComplete="off"
                            value={seconds}
                            onChange={(event) => setSeconds(digitsOnly(event.target.value, 2))}
                            aria-label="Custom time limit in seconds"
                            aria-invalid={customError !== null}
                            className="tabular w-20 rounded-xl border-2 border-ink/20 bg-parchment/60 px-3 py-2.5 text-center text-xl font-bold text-ink focus:border-ink focus:outline-none"
                          />
                        </label>
                        <div className="pb-2 pl-2">
                          {customError ? (
                            <p className="text-xs font-bold text-clay" role="alert">
                              {customError}
                            </p>
                          ) : (
                            <p className="text-xs font-semibold text-teal" role="status">
                              = {formatDurationLabel(customTotal)}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span className="mr-1 text-[0.68rem] font-bold uppercase tracking-wider text-ink-muted">
                        Quick pick
                      </span>
                      {CUSTOM_PRESETS.map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => applyPreset(preset)}
                          className={cn(
                            'rounded-full border-2 px-3.5 py-1.5 text-xs font-bold transition-colors',
                            customTotal === preset && customError === null
                              ? 'border-ink bg-ink text-cream'
                              : 'border-line bg-parchment text-ink-soft hover:border-ink hover:text-ink',
                          )}
                        >
                          {formatDurationLabel(preset)}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Round summary */}
              <div className="mt-5 flex flex-wrap items-center gap-2 text-sm">
                <span className="eyebrow mr-1 text-[0.66rem] text-ink-muted">Your round</span>
                <span className="rounded-full border border-ink bg-gold-pale px-3 py-1.5 text-xs font-bold text-ink">
                  {LANGUAGE_META[language].label}
                </span>
                <span aria-hidden="true" className="text-ink-muted">
                  ×
                </span>
                <span
                  className={cn(
                    'rounded-full border px-3 py-1.5 text-xs font-bold',
                    mode ? 'border-ink bg-cream text-ink' : 'border-dashed border-line text-ink-muted',
                  )}
                >
                  {mode ? modeMeta(language, mode).label : 'Mode not chosen'}
                </span>
                <span aria-hidden="true" className="text-ink-muted">
                  ×
                </span>
                <span
                  className={cn(
                    'rounded-full border px-3 py-1.5 text-xs font-bold',
                    timerKey && (timerKey !== 'custom' || customReady)
                      ? 'border-ink bg-cream text-ink'
                      : 'border-dashed border-line text-ink-muted',
                  )}
                >
                  {selectedTimerLabel ?? 'Time limit not chosen'}
                </span>
              </div>
            </>
          )}

          {/* Wizard controls */}
          <div className="mt-8 flex flex-col gap-3 border-t border-dashed border-ink/15 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center">
              {step > 1 ? (
                <Button
                  variant="soft"
                  size="md"
                  onClick={() => goToStep((step - 1) as Step)}
                  className="w-full sm:w-auto"
                >
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                  Back
                </Button>
              ) : (
                <span className="text-xs font-bold uppercase tracking-wider text-ink-muted">Step 1 of 3</span>
              )}
            </div>

            {step < 3 ? (
              <div className="flex flex-col gap-2 sm:items-end">
                <Button
                  size="lg"
                  onClick={() => goToStep((step + 1) as Step)}
                  disabled={step === 2 && mode === null}
                  className="w-full sm:w-auto"
                >
                  {step === 1 ? 'Next: Play Mode' : 'Next: Time Limit'}
                  <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </Button>
                {step === 2 && mode === null && (
                  <p className="text-xs font-medium text-ink-muted">Pick a play mode to continue.</p>
                )}
              </div>
            ) : (
              <div className="flex flex-col gap-2 sm:items-end">
                <Button size="lg" onClick={handleStart} disabled={!canStart} className="w-full sm:w-auto">
                  Start Game
                  <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </Button>
                {!canStart && (
                  <p className="text-xs font-medium text-ink-muted">
                    {mode === null && !timerChosen
                      ? 'Pick a play mode and a valid time limit to start.'
                      : mode === null
                        ? 'Pick a play mode to start.'
                        : 'Pick a valid time limit to start.'}
                  </p>
                )}
              </div>
            )}
          </div>
        </section>
      </div>
    </>
  )
}
