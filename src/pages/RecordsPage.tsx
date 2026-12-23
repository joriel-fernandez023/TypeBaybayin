import { useState } from 'react'
import { ChevronDown, Gauge, Heart, ListChecks, Target, Timer, Trophy } from 'lucide-react'
import { RecordsExplorer, StatPill } from '../components/records/RecordsExplorer'
import { RecordsHeader } from '../components/layout/RecordsHeader'
import { Button, ButtonLink } from '../components/ui/Button'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { LanguageSwitch } from '../components/ui/LanguageSwitch'
import { useRecords } from '../hooks/useRecords'
import {
  LANGUAGE_META,
  NO_TIMER_LIVES,
  modeMeta,
  timerLabel,
  type Language,
} from '../lib/gameConfig'
import { allAttempts, clearRecords, totalAttempts, type Attempt } from '../lib/records'
import { formatDate, formatPercent } from '../lib/utils'

const ATTEMPTS_PAGE = 20

/** Orders attempts for the "top round" highlight: accuracy first, then speed, words and recency. */
function compareBest(a: Attempt, b: Attempt): number {
  if (a.accuracy !== b.accuracy) return b.accuracy - a.accuracy
  if (a.wps !== b.wps) return b.wps - a.wps
  if (a.solvedWords !== b.solvedWords) return b.solvedWords - a.solvedWords
  return b.date - a.date
}

export function RecordsPage() {
  const book = useRecords()
  const [language, setLanguage] = useState<Language>('tagalog')
  const [confirmClear, setConfirmClear] = useState(false)
  const [visibleCount, setVisibleCount] = useState(ATTEMPTS_PAGE)

  const languageLabel = LANGUAGE_META[language].label
  const languageBook = book[language]
  const attempts = allAttempts(languageBook)
  const total = attempts.length
  const grandTotal = totalAttempts(book)
  const visibleAttempts = attempts.slice(0, visibleCount)

  let bestAccuracy: number | null = null
  let bestWps: number | null = null
  let mostWords: number | null = null
  let bestRound: Attempt | null = null
  for (const attempt of attempts) {
    bestAccuracy = bestAccuracy === null ? attempt.accuracy : Math.max(bestAccuracy, attempt.accuracy)
    bestWps = bestWps === null ? attempt.wps : Math.max(bestWps, attempt.wps)
    mostWords = mostWords === null ? attempt.solvedWords : Math.max(mostWords, attempt.solvedWords)
    if (!bestRound || compareBest(attempt, bestRound) < 0) bestRound = attempt
  }
  const lastPlayed = attempts.length > 0 ? attempts[0].date : null
  const hiddenCount = total - visibleAttempts.length

  return (
    <>
      <RecordsHeader total={grandTotal} onClear={() => setConfirmClear(true)} />

      {/* Page header */}
      <section className="relative overflow-hidden border-b border-line bg-parchment-deep/70">
        <div aria-hidden="true" className="weave absolute inset-0 opacity-70" />
        <div className="relative mx-auto flex max-w-7xl flex-col gap-5 px-5 pb-9 pt-10 sm:px-8 sm:pb-10 sm:pt-14 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <h1 className="font-display text-4xl font-semibold leading-[1.02] tracking-[-0.03em] text-ink text-balance sm:text-5xl">
              <em className="italic text-gold-deep">Records</em>
            </h1>
            <p className="mt-3 text-base leading-relaxed text-ink-soft sm:text-[1.05rem]">
              Every finished round, saved in this browser and grouped by play mode and time limit. Tagalog and English
              rounds are kept in separate books — use the switch to view one language at a time. Clearing site data or
              switching devices starts a fresh book.
            </p>
          </div>
          <div className="flex flex-col gap-2 self-start lg:self-auto">
            <span className="text-[0.66rem] font-bold uppercase tracking-[0.14em] text-ink-muted">
              Viewing records for
            </span>
            <LanguageSwitch
              value={language}
              onChange={(next) => {
                setLanguage(next)
                setVisibleCount(ATTEMPTS_PAGE)
              }}
              label="Records language"
            />
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-8 px-5 py-10 sm:px-8 lg:py-12">
        {/* 1 · Best record */}
        <section
          aria-labelledby="best-record-heading"
          className="rounded-[2rem] border-2 border-ink/10 bg-cream/70 p-4 sm:p-6 lg:p-8"
        >
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="eyebrow text-[0.64rem] text-gold-deep">01 · Overview</p>
              <h2
                id="best-record-heading"
                className="mt-1.5 flex items-center gap-2.5 font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl"
              >
                <Trophy className="h-6 w-6 shrink-0 text-gold-deep" aria-hidden="true" />
                Best Record
              </h2>
              <p className="mt-1 text-sm text-ink-soft">
                Your strongest {languageLabel} numbers across every mode and time limit.
              </p>
            </div>
            {lastPlayed !== null && (
              <p className="text-sm text-ink-soft">
                Last {languageLabel} round{' '}
                <span className="font-bold text-ink">{formatDate(lastPlayed)}</span>
              </p>
            )}
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <StatPill
              icon={Target}
              label={`${languageLabel} best accuracy`}
              value={bestAccuracy === null ? '—' : formatPercent(bestAccuracy)}
            />
            <StatPill
              icon={Gauge}
              label={`${languageLabel} best speed`}
              value={bestWps === null ? '—' : `${bestWps.toFixed(2)} WPS`}
            />
            <StatPill
              icon={ListChecks}
              label="Most words in a round"
              value={mostWords === null ? '—' : String(mostWords)}
            />
            <StatPill icon={Trophy} label={`${languageLabel} rounds recorded`} value={String(total)} />
          </div>

          {bestRound ? (
            <div className="mt-5 flex flex-col gap-4 rounded-2xl border-2 border-ink bg-ink p-5 text-cream shadow-hard-gold lg:flex-row lg:items-center lg:justify-between lg:gap-8">
              <div className="min-w-0">
                <p className="eyebrow text-gold-light">Top round · highest accuracy</p>
                <p className="mt-2 font-display text-xl font-semibold leading-tight sm:text-2xl">
                  {modeMeta(bestRound.language, bestRound.mode).label}
                  <span className="text-cream/55"> · </span>
                  {timerLabel(bestRound.timerKey, bestRound.durationSec)}
                </p>
                <p className="mt-1 text-sm text-cream/65">
                  {LANGUAGE_META[bestRound.language].label} · {formatDate(bestRound.date)}
                </p>
              </div>
              <dl className="grid shrink-0 grid-cols-3 gap-5 border-t border-cream/15 pt-4 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-8">
                <div>
                  <dt className="text-[0.64rem] font-bold uppercase tracking-wider text-gold-light">Accuracy</dt>
                  <dd className="tabular mt-1 font-display text-2xl font-semibold leading-none">
                    {formatPercent(bestRound.accuracy)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[0.64rem] font-bold uppercase tracking-wider text-gold-light">Speed</dt>
                  <dd className="tabular mt-1 font-display text-2xl font-semibold leading-none">
                    {bestRound.wps.toFixed(2)}
                    <span className="ml-1 font-sans text-xs font-semibold text-cream/60">WPS</span>
                  </dd>
                </div>
                <div>
                  <dt className="text-[0.64rem] font-bold uppercase tracking-wider text-gold-light">Words</dt>
                  <dd className="tabular mt-1 font-display text-2xl font-semibold leading-none">
                    {bestRound.solvedWords}
                  </dd>
                </div>
              </dl>
            </div>
          ) : (
            <div className="mt-5 flex flex-col gap-3 rounded-2xl border border-dashed border-line bg-parchment/60 px-5 py-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-display text-xl font-semibold text-ink">No {languageLabel} best record yet.</p>
                <p className="mt-1 text-sm leading-relaxed text-ink-soft">
                  Finish your first {languageLabel} round and your best accuracy, speed and word count will appear here.
                </p>
              </div>
              <ButtonLink to={`/play?lang=${language}`} size="md" className="self-start sm:self-auto">
                Play {languageLabel}
              </ButtonLink>
            </div>
          )}
        </section>

        {/* 2 · Record by mode and time limit */}
        <section
          aria-labelledby="mode-record-heading"
          className="rounded-[2rem] border-2 border-ink/10 bg-cream/70 p-4 sm:p-6 lg:p-8"
        >
          <p className="eyebrow text-[0.64rem] text-gold-deep">02 · By mode</p>
          <h2
            id="mode-record-heading"
            className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl"
          >
            Record by Mode and Time Limit
          </h2>
          <p className="mt-1 text-sm text-ink-soft">
            Choose {language === 'english' ? 'an' : 'a'} {languageLabel} mode, then open any timer card to see its
            saved attempts.
          </p>
          <div className="mt-6">
            <RecordsExplorer
              language={language}
              onLanguageChange={setLanguage}
              showSwitch={false}
            />
          </div>
        </section>

        {/* 3 · Attempts */}
        <section
          aria-labelledby="attempts-heading"
          className="rounded-[2rem] border-2 border-ink/10 bg-cream/70 p-4 sm:p-6 lg:p-8"
        >
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="eyebrow text-[0.64rem] text-gold-deep">03 · History</p>
              <h2
                id="attempts-heading"
                className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl"
              >
                {languageLabel} Attempts
              </h2>
              <p className="mt-1 text-sm text-ink-soft">
                {total === 0
                  ? `No ${languageLabel} rounds yet — your finished rounds will appear here.`
                  : total === 1
                    ? `1 saved ${languageLabel} round, newest first.`
                    : `All ${total} saved ${languageLabel} rounds, newest first.`}
              </p>
            </div>
            <ButtonLink to={`/play?lang=${language}`} size="sm" variant="dark">
              Play {languageLabel}
            </ButtonLink>
          </div>

          {visibleAttempts.length === 0 ? (
            <div className="mt-5 rounded-2xl border border-dashed border-line bg-parchment/60 px-5 py-8 text-center">
              <p className="font-display text-xl font-semibold text-ink">
                No {languageLabel} record yet… for now.
              </p>
              <p className="mx-auto mt-1 max-w-md text-sm leading-relaxed text-ink-soft">
                Pick a mode and a time limit on the Play page. Every completed {languageLabel} round — timed or
                five-lives — is saved here automatically, separate from the other language.
              </p>
              <ButtonLink to={`/play?lang=${language}`} size="md" className="mt-5">
                Start your first {languageLabel} round
              </ButtonLink>
            </div>
          ) : (
            <>
              <ul className="mt-5 space-y-2.5">
                {visibleAttempts.map((attempt, index) => (
                  <li
                    key={attempt.id}
                    className="grid grid-cols-2 gap-x-4 gap-y-3 rounded-2xl border border-line bg-cream px-4 py-3.5 sm:grid-cols-[minmax(0,1.5fr)_repeat(4,minmax(0,1fr))] sm:items-center"
                  >
                    <div className="col-span-2 sm:col-span-1">
                      <p className="text-sm font-bold text-ink">
                        <span className="tabular mr-1.5 font-semibold text-ink-muted">#{total - index}</span>
                        {modeMeta(attempt.language, attempt.mode).label}
                        <span className="ml-1.5 font-semibold text-ink-soft">
                          · {timerLabel(attempt.timerKey, attempt.durationSec)}
                        </span>
                      </p>
                      <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-xs text-ink-muted">
                        <span className="rounded-full bg-gold-pale px-2 py-0.5 text-[0.62rem] font-bold uppercase tracking-wide text-gold-deep">
                          {LANGUAGE_META[attempt.language].label}
                        </span>
                        {formatDate(attempt.date)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[0.64rem] font-bold uppercase tracking-wider text-ink-muted">Accuracy</p>
                      <p className="tabular text-sm font-bold text-ink">{formatPercent(attempt.accuracy)}</p>
                    </div>
                    <div>
                      <p className="text-[0.64rem] font-bold uppercase tracking-wider text-ink-muted">Speed</p>
                      <p className="tabular text-sm font-bold text-ink">{attempt.wps.toFixed(2)} WPS</p>
                    </div>
                    <div>
                      <p className="text-[0.64rem] font-bold uppercase tracking-wider text-ink-muted">Words</p>
                      <p className="tabular text-sm font-bold text-ink">{attempt.solvedWords}</p>
                    </div>
                    <div>
                      <p className="text-[0.64rem] font-bold uppercase tracking-wider text-ink-muted">
                        {attempt.livesLeft !== null ? 'Lives left' : 'Ended'}
                      </p>
                      <p className="tabular inline-flex items-center gap-1.5 text-sm font-bold text-ink">
                        {attempt.livesLeft !== null ? (
                          <>
                            <Heart className="h-3.5 w-3.5 text-clay" fill="currentColor" aria-hidden="true" />
                            {attempt.livesLeft} / {NO_TIMER_LIVES}
                          </>
                        ) : (
                          <>
                            <Timer className="h-3.5 w-3.5 text-gold-deep" aria-hidden="true" />
                            Time&apos;s up
                          </>
                        )}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>

              {hiddenCount > 0 && (
                <div className="mt-5 flex flex-col items-center gap-2">
                  <Button variant="soft" size="md" onClick={() => setVisibleCount((count) => count + ATTEMPTS_PAGE)}>
                    Show {Math.min(ATTEMPTS_PAGE, hiddenCount)} more
                    <ChevronDown className="h-4 w-4" aria-hidden="true" />
                  </Button>
                  <p className="text-xs text-ink-muted">
                    Showing {visibleAttempts.length} of {total}
                  </p>
                </div>
              )}
            </>
          )}
        </section>

        <p className="text-center text-xs leading-relaxed text-ink-muted">
          Records live in this browser&apos;s local storage under the key{' '}
          <code className="rounded bg-cream px-1.5 py-0.5 font-bold text-ink-soft">typebaybayin.records.v2</code>, with
          separate Tagalog and English books. Earlier v1 records were moved into the Tagalog book. Each mode keeps up to
          20 attempts per time limit.
        </p>
      </div>

      <ConfirmDialog
        open={confirmClear}
        title="Clear all local records?"
        description="This permanently removes every saved Tagalog and English attempt for all four modes and five time limits from this browser. Lesson progress and practice history are not affected. This cannot be undone."
        confirmLabel="Clear everything"
        cancelLabel="Keep my records"
        tone="danger"
        onConfirm={() => {
          clearRecords()
          setConfirmClear(false)
        }}
        onCancel={() => setConfirmClear(false)}
      />
    </>
  )
}
