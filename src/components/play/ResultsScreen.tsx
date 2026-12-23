import { CheckCircle2, Gauge, Heart, RotateCcw, Settings2, Sparkles, Target, Timer, Trophy, Type } from 'lucide-react'
import type { GameController, GameResult } from '../../hooks/useGame'
import { LANGUAGE_META, NO_TIMER_LIVES, modeMeta, timerLabel } from '../../lib/gameConfig'
import { toBaybayin } from '../../lib/baybayin'
import { cn, formatClock, formatPercent } from '../../lib/utils'
import { PlayHeader } from '../layout/PlayHeader'
import { Bb } from '../ui/BaybayinText'
import { Button, ButtonLink } from '../ui/Button'

const SALAMAT = toBaybayin('salamat')

interface ResultsScreenProps {
  game: GameController
  result: GameResult
}

interface PrimaryStat {
  key: string
  icon: typeof Target
  label: string
  value: string
  caption: string
  isNewBest: boolean
}

export function ResultsScreen({ game, result }: ResultsScreenProps) {
  const { attempt, reason, config } = result
  const meta = modeMeta(config.language, config.mode)
  const languageLabel = LANGUAGE_META[config.language].label
  const limitLabel = timerLabel(config.timerKey, attempt.durationSec)
  const isNoTimer = attempt.livesLeft !== null
  const subtitle =
    reason === 'time'
      ? 'The clock reached zero. Here is how your round went.'
      : 'All five lives are gone — but every wrong guess taught you something.'

  const accuracyStat: PrimaryStat = {
    key: 'accuracy',
    icon: Target,
    label: 'Accuracy',
    value: formatPercent(attempt.accuracy),
    caption: 'clean typing across the whole round',
    isNewBest: result.isNewBestAccuracy,
  }
  const speedStat: PrimaryStat = {
    key: 'speed',
    icon: Gauge,
    label: 'Speed',
    value: `${attempt.wps.toFixed(2)} WPS`,
    caption: `${languageLabel} words solved per second`,
    isNewBest: result.isNewBestWps,
  }
  const wordsStat: PrimaryStat = {
    key: 'words',
    icon: Type,
    label: 'Words translated',
    value: String(attempt.solvedWords),
    caption: `${attempt.solvedItems} ${meta.unit}${attempt.solvedItems === 1 ? '' : 's'} solved in ${formatClock(attempt.elapsedSec)}`,
    isNewBest: result.isNewBestWords,
  }
  const primaryStats = isNoTimer ? [wordsStat, accuracyStat, speedStat] : [accuracyStat, speedStat, wordsStat]

  const breakdown = [
    { label: 'Clean keystrokes', value: `${attempt.cleanKeystrokes} of ${attempt.totalKeystrokes}` },
    { label: 'Mistakes & corrections', value: String(attempt.errors) },
    { label: 'Solved items', value: `${attempt.solvedItems} ${meta.unit}${attempt.solvedItems === 1 ? '' : 's'}` },
    {
      label: isNoTimer ? 'Time survived' : 'Time played',
      value: formatClock(attempt.elapsedSec),
    },
    {
      label: isNoTimer ? 'Lives left' : 'Time limit',
      value: isNoTimer ? `${attempt.livesLeft ?? 0} of ${NO_TIMER_LIVES}` : limitLabel,
    },
    { label: 'Saved under', value: `${languageLabel} · ${meta.label} · ${limitLabel}` },
  ]

  return (
    <>
      <PlayHeader status="finished" />
      <div className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="dot-grid pointer-events-none absolute inset-0 opacity-50 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]"
        />
      <div
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute -top-10 right-0 hidden select-none text-[13rem] leading-none opacity-[0.07] lg:block',
          'bb',
        )}
      >
        {SALAMAT}
      </div>

      <div className="relative mx-auto max-w-4xl px-5 pb-16 pt-10 sm:px-8 sm:pt-14">
        <div className="text-center">
          <p className="eyebrow inline-flex items-center gap-2.5 text-gold-deep">
            <span className="h-px w-6 bg-gold-deep/60" aria-hidden="true" />
            Round complete
            <span className="h-px w-6 bg-gold-deep/60" aria-hidden="true" />
          </p>
          <h1 className="mt-4 font-display text-4xl font-semibold leading-[1.02] tracking-[-0.03em] text-ink sm:text-5xl">
            {reason === 'time' ? (
              <>
                Time&apos;s up! <span className="italic text-gold-deep">Magaling ka!</span>
              </>
            ) : (
              <>
                Out of lives — <span className="italic text-gold-deep">halika ulit!</span>
              </>
            )}
          </h1>
          <p className="mx-auto mt-3 max-w-xl text-base text-ink-soft">
            {subtitle} {reason === 'lives' ? 'Come back for another round whenever you are ready.' : ''}
          </p>
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs font-bold">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-ink/12 bg-gold-pale px-3 py-1.5 text-ink">
              {languageLabel}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-ink/12 bg-cream px-3 py-1.5 text-ink">
              <Bb latin="ka" className="text-base leading-none text-gold-deep" aria-hidden="true" />
              {meta.label}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-ink px-3 py-1.5 text-cream">
              {isNoTimer ? (
                <Heart className="h-3.5 w-3.5 text-gold-light" fill="currentColor" aria-hidden="true" />
              ) : (
                <Timer className="h-3.5 w-3.5 text-gold-light" aria-hidden="true" />
              )}
              {limitLabel}
            </span>
          </div>
        </div>

        {/* Primary stats */}
        <div className="mt-9 grid gap-4 sm:grid-cols-3">
          {primaryStats.map((stat) => (
            <article
              key={stat.key}
              className="relative flex flex-col rounded-3xl border-2 border-ink bg-cream p-5 shadow-hard sm:p-6"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="eyebrow text-[0.64rem] text-ink-muted">{stat.label}</span>
                <span className="grid h-9 w-9 place-items-center rounded-xl bg-gold-pale text-gold-deep">
                  <stat.icon className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
              <p className="tabular mt-4 font-display text-[2.35rem] font-semibold leading-none tracking-tight text-ink">
                {stat.value}
              </p>
              <p className="mt-2 text-xs leading-relaxed text-ink-muted">{stat.caption}</p>
              {/* A round that solved nothing sets no meaningful personal best. */}
              {stat.isNewBest && attempt.solvedItems > 0 && (
                <p className="mt-4 inline-flex w-fit items-center gap-1.5 rounded-full bg-teal px-2.5 py-1 text-[0.66rem] font-bold uppercase tracking-wider text-cream">
                  <Sparkles className="h-3 w-3 text-gold-light" aria-hidden="true" />
                  New personal best
                </p>
              )}
            </article>
          ))}
        </div>

        {/* Breakdown */}
        <section aria-labelledby="breakdown-heading" className="mt-5 rounded-3xl border-2 border-ink/10 bg-cream/75 p-5 sm:p-6">
          <h2 id="breakdown-heading" className="flex items-center gap-2 font-display text-xl font-semibold tracking-tight text-ink">
            <Trophy className="h-5 w-5 text-gold-deep" aria-hidden="true" />
            Round breakdown
          </h2>
          <dl className="mt-4 grid grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-3">
            {breakdown.map((item) => (
              <div key={item.label}>
                <dt className="text-[0.64rem] font-bold uppercase tracking-[0.13em] text-ink-muted">{item.label}</dt>
                <dd className="tabular mt-1 text-sm font-bold text-ink">{item.value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-5 border-t border-dashed border-ink/15 pt-4 text-xs leading-relaxed text-ink-muted">
            <span className="font-bold text-ink-soft">How it is scored:</span> accuracy is the share of keystrokes typed
            cleanly on the first try — wrong letters and backspaces count as errors. Speed is solved {languageLabel}{' '}
            words divided by elapsed seconds (WPS). No Timer rounds are recorded with your remaining lives instead of a
            time limit.
          </p>
        </section>

        <p className="mt-5 flex items-center justify-center gap-2 text-center text-sm font-semibold text-teal-deep">
          <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          Saved to local {languageLabel} records under {meta.label} · {limitLabel}.
        </p>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:justify-center">
          <Button size="lg" onClick={() => game.start(result.config)}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Play again
          </Button>
          <Button variant="outline" size="lg" onClick={game.quit}>
            <Settings2 className="h-4 w-4" aria-hidden="true" />
            Change setup
          </Button>
          <ButtonLink to="/records" variant="soft" size="lg">
            <Trophy className="h-4 w-4" aria-hidden="true" />
            View records
          </ButtonLink>
        </div>
      </div>
      </div>
    </>
  )
}
