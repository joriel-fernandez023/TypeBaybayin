import { useState } from 'react'
import { ArrowUpRight, Gauge, ListChecks, Target } from 'lucide-react'
import { useRecords } from '../../hooks/useRecords'
import { LANGUAGE_META, MODES, TIMER_KEYS, type Language } from '../../lib/gameConfig'
import { formatPercent } from '../../lib/utils'
import { RecordsExplorer, StatPill } from '../records/RecordsExplorer'
import { ButtonLink } from '../ui/Button'
import { LanguageSwitch } from '../ui/LanguageSwitch'
import { SectionHeading } from '../ui/SectionHeading'

export function RecordsPreview() {
  const book = useRecords()
  const [language, setLanguage] = useState<Language>('tagalog')
  const languageBook = book[language]
  let rounds = 0
  let bestAccuracy: number | null = null
  let bestWps: number | null = null
  for (const mode of MODES) {
    for (const timer of TIMER_KEYS) {
      for (const attempt of languageBook[mode][timer]) {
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
            title="Your Progress"
            description="Every finished round is saved in this browser, grouped by vocabulary language, game mode and time limit. Tagalog and English records stay in separate books. Timed rounds are recorded by accuracy and speed (words per second); No Timer rounds keep your five-lives results."
          />
          <div className="flex flex-wrap items-center gap-3 self-start">
            <LanguageSwitch value={language} onChange={setLanguage} label="Progress records language" />
            <ButtonLink to="/records" variant="outline" size="md">
              Records
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </ButtonLink>
          </div>
        </div>

        <div className="mt-8 grid gap-3 sm:grid-cols-3">
          <StatPill icon={ListChecks} label={`${LANGUAGE_META[language].label} rounds recorded`} value={String(rounds)} />
          <StatPill
            icon={Target}
            label={`${LANGUAGE_META[language].label} best accuracy`}
            value={bestAccuracy === null ? '—' : formatPercent(bestAccuracy)}
          />
          <StatPill
            icon={Gauge}
            label={`${LANGUAGE_META[language].label} best speed`}
            value={bestWps === null ? '—' : `${bestWps.toFixed(2)} WPS`}
          />
        </div>

        <div className="mt-5 rounded-[2rem] border-2 border-ink/10 bg-cream/70 p-4 sm:p-6 lg:p-8">
          <RecordsExplorer compact language={language} onLanguageChange={setLanguage} showSwitch={false} />
        </div>
      </div>
    </section>
  )
}
