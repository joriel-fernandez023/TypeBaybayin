import { ArrowUpRight, Gauge, ListChecks, Target } from 'lucide-react'
import { useRecords } from '../../hooks/useRecords'
import { MODES, TIMER_KEYS } from '../../lib/gameConfig'
import { formatPercent } from '../../lib/utils'
import { RecordsExplorer, StatPill } from '../records/RecordsExplorer'
import { ButtonLink } from '../ui/Button'
import { SectionHeading } from '../ui/SectionHeading'

export function RecordsPreview() {
  const book = useRecords()
  let rounds = 0
  let bestAccuracy: number | null = null
  let bestWps: number | null = null
  for (const mode of MODES) {
    for (const timer of TIMER_KEYS) {
      for (const attempt of book[mode][timer]) {
        rounds++
        bestAccuracy = bestAccuracy === null ? attempt.accuracy : Math.max(bestAccuracy, attempt.accuracy)
        bestWps = bestWps === null ? attempt.wps : Math.max(bestWps, attempt.wps)
      }
    }
  }

  return (
    <section id="records" className="relative scroll-mt-24 overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 top-10 hidden h-64 w-64 rounded-full border border-dashed border-gold/40 lg:block"
      />
      <div className="relative mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-24">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            eyebrow="Local user record"
            title={
              <>
                Your progress, <em className="italic text-gold-deep">kept on this device</em>
              </>
            }
            description="Every finished round is saved in this browser, grouped by game mode and time limit. Timed rounds are recorded by accuracy and speed (words per second); No Timer rounds keep your five-lives results. Pick a mode and a timer card to open its saved attempts."
          />
          <ButtonLink to="/records" variant="outline" size="md" className="self-start">
            Records
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </ButtonLink>
        </div>

        <div className="mt-8 grid gap-3 sm:grid-cols-3">
          <StatPill icon={ListChecks} label="Rounds recorded" value={String(rounds)} />
          <StatPill icon={Target} label="Best accuracy overall" value={bestAccuracy === null ? '—' : formatPercent(bestAccuracy)} />
          <StatPill icon={Gauge} label="Best speed overall" value={bestWps === null ? '—' : `${bestWps.toFixed(2)} WPS`} />
        </div>

        <div className="mt-5 rounded-[2rem] border-2 border-ink/10 bg-cream/70 p-4 sm:p-6 lg:p-8">
          <RecordsExplorer compact />
        </div>
      </div>
    </section>
  )
}
