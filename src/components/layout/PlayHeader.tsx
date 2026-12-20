import { Check, CheckCircle2 } from 'lucide-react'
import { cn } from '../../lib/utils'
import { SiteHeader } from './SiteHeader'

export type PlayStep = 1 | 2 | 3

const PLAY_STEPS: { number: PlayStep; label: string }[] = [
  { number: 1, label: 'General Instruction' },
  { number: 2, label: 'Play Mode' },
  { number: 3, label: 'Time Limit' },
]

interface StepTabsProps {
  step: PlayStep
  modeChosen: boolean
  timerChosen: boolean
  onSelectStep: (step: PlayStep) => void
  /** Stacked, centred tabs for the narrow second row below `md`. */
  compact?: boolean
}

function StepTabs({ step, modeChosen, timerChosen, onSelectStep, compact = false }: StepTabsProps) {
  return (
    <nav aria-label="Play setup steps">
      <ol className={compact ? 'grid grid-cols-3 gap-1.5' : 'flex items-center gap-1.5'}>
        {PLAY_STEPS.map((item) => {
          const current = step === item.number
          const done =
            !current && (item.number === 1 ? step > 1 : item.number === 2 ? modeChosen : timerChosen)
          return (
            <li key={item.number} className="min-w-0">
              <button
                type="button"
                onClick={() => onSelectStep(item.number)}
                aria-current={current ? 'step' : undefined}
                className={cn(
                  'flex h-full w-full items-center rounded-full border-2 font-bold leading-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-deep',
                  compact
                    ? 'justify-center gap-1 rounded-xl px-1 py-1.5 text-center text-[0.66rem] leading-[1.15]'
                    : 'gap-2 whitespace-nowrap px-3 py-2 text-[0.8rem]',
                  current
                    ? 'border-ink bg-ink text-cream shadow-[2px_2px_0_0_var(--color-gold)]'
                    : done
                      ? 'border-ink/20 bg-cream text-ink hover:border-ink'
                      : 'border-ink/12 bg-cream/60 text-ink-soft hover:border-ink hover:text-ink',
                )}
              >
                <span
                  aria-hidden="true"
                  className={cn(
                    'grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 text-[0.62rem] font-bold',
                    current
                      ? 'border-gold bg-gold text-ink'
                      : done
                        ? 'border-teal/30 bg-teal-pale text-teal-deep'
                        : 'border-line bg-parchment text-ink-muted',
                  )}
                >
                  {done ? <Check className="h-3 w-3" strokeWidth={3} /> : item.number}
                </span>
                <span className={cn(compact && 'min-w-0 text-balance text-left')}>{item.label}</span>
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

interface PlayHeaderProps {
  /** Setup wizard: current step and callbacks. Omit during a round or on results. */
  step?: PlayStep
  modeChosen?: boolean
  timerChosen?: boolean
  onSelectStep?: (step: PlayStep) => void
  /** Round screens: a plain status pill replaces the setup tabs. */
  status?: 'playing' | 'finished'
}

/**
 * Header for the Play page. During setup the three wizard steps live in the
 * header itself and are always clickable; during a round or on the results
 * screen a plain status label is shown instead.
 */
export function PlayHeader({
  step,
  modeChosen = false,
  timerChosen = false,
  onSelectStep,
  status,
}: PlayHeaderProps) {
  const isSetup = step !== undefined && onSelectStep !== undefined

  return (
    <SiteHeader
      below={
        isSetup ? (
          <StepTabs
            step={step}
            modeChosen={modeChosen}
            timerChosen={timerChosen}
            onSelectStep={onSelectStep}
            compact
          />
        ) : undefined
      }
      belowClassName="md:hidden"
    >
      {isSetup ? (
        <div className="hidden md:block">
          <StepTabs
            step={step}
            modeChosen={modeChosen}
            timerChosen={timerChosen}
            onSelectStep={onSelectStep}
          />
        </div>
      ) : status === 'playing' ? (
        <span
          role="status"
          aria-label="Round in progress"
          className="inline-flex items-center gap-2 rounded-full border border-ink/12 bg-cream px-3 py-1.5 text-xs font-bold text-ink"
        >
          <span aria-hidden="true" className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full rounded-full bg-teal opacity-60 motion-safe:animate-ping" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-teal" />
          </span>
          <span aria-hidden="true" className="sm:hidden">
            Playing
          </span>
          <span aria-hidden="true" className="hidden sm:inline">
            Round in progress
          </span>
        </span>
      ) : status === 'finished' ? (
        <span
          role="status"
          aria-label="Round complete"
          className="inline-flex items-center gap-1.5 rounded-full border border-ink/12 bg-cream px-3 py-1.5 text-xs font-bold text-ink"
        >
          <CheckCircle2 className="h-3.5 w-3.5 text-teal" aria-hidden="true" />
          <span aria-hidden="true" className="sm:hidden">
            Complete
          </span>
          <span aria-hidden="true" className="hidden sm:inline">
            Round complete
          </span>
        </span>
      ) : null}
    </SiteHeader>
  )
}
