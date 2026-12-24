import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Eye,
  Keyboard,
  Languages,
  PenLine,
  RotateCcw,
  Sparkles,
  X,
  XCircle,
} from 'lucide-react'
import { isCorrectAnswer, sanitizeTyped, toBaybayin } from '../../lib/baybayin'
import { LANGUAGE_META, type Language } from '../../lib/gameConfig'
import { buildPracticeRound, type PracticeKind, type PracticeQuestion } from '../../lib/practice'
import { cn } from '../../lib/utils'
import { TranslatorSandbox } from '../tools/TranslatorSandbox'
import { Bb } from '../ui/BaybayinText'
import { Button, ButtonLink } from '../ui/Button'
import { LanguageSwitch } from '../ui/LanguageSwitch'

const ROUND_SIZE = 10
const LETTERS = ['A', 'B', 'C', 'D']

type ActivityKind = PracticeKind | 'sandbox'
type AnswerStatus = 'unanswered' | 'correct' | 'wrong'

interface Session {
  kind: PracticeKind
  questions: PracticeQuestion[]
  index: number
  score: number
  selected: string | null
  typed: string
  status: AnswerStatus
  done: boolean
}

const ACTIVITIES = [
  {
    kind: 'recognize' as const,
    title: 'Kilalanin',
    subtitle: 'Recognize',
    icon: Eye,
    blurb: 'See one glyph and choose the sound it makes. The fastest way to memorise the chart.',
    sample: toBaybayin('bi'),
    cta: 'Start recognizing',
  },
  {
    kind: 'read' as const,
    title: 'Bumasa',
    subtitle: 'Read',
    icon: Keyboard,
    blurb: 'Read a glyph or a short word and type its reading in Latin letters.',
    sample: toBaybayin('tubig'),
    cta: 'Start reading',
  },
  {
    kind: 'write' as const,
    title: 'Sumulat',
    subtitle: 'Write',
    icon: PenLine,
    blurb: 'Hear a sound in your head, then pick the Baybayin glyph that writes it.',
    sample: toBaybayin('ku'),
    cta: 'Start writing',
  },
]

function summaryFor(score: number, total: number): { title: string; note: string } {
  const ratio = total > 0 ? score / total : 0
  if (ratio >= 0.9) return { title: 'Mahusay! You have mastered this drill.', note: 'Try another activity or take your skills to the Play page.' }
  if (ratio >= 0.7) return { title: 'Magaling! Almost perfect.', note: 'One more round and those marks will be second nature.' }
  if (ratio >= 0.4) return { title: 'Good start — keep practising.', note: 'Review the chart in Lesson 2, then give it another go.' }
  return { title: 'Every expert starts here.', note: 'Study the chart and the rules, then try this drill again.' }
}

export function PracticePanel() {
  const [view, setView] = useState<ActivityKind | null>(null)
  const [language, setLanguage] = useState<Language>('tagalog')
  const [session, setSession] = useState<Session | null>(null)
  const nextButtonRef = useRef<HTMLButtonElement>(null)
  const readInputRef = useRef<HTMLInputElement>(null)

  const status = session?.status
  const index = session?.index ?? 0
  const done = session?.done ?? false
  const kind = session?.kind

  useEffect(() => {
    if (!kind || done) return
    if (status === 'correct' || status === 'wrong') {
      nextButtonRef.current?.focus()
    } else if (kind === 'read') {
      readInputRef.current?.focus()
    }
  }, [status, index, done, kind])

  function startRound(nextKind: PracticeKind) {
    setSession({
      kind: nextKind,
      questions: buildPracticeRound(nextKind, ROUND_SIZE, Math.random, language),
      index: 0,
      score: 0,
      selected: null,
      typed: '',
      status: 'unanswered',
      done: false,
    })
    setView(nextKind)
  }

  function leaveActivity() {
    setView(null)
    setSession(null)
  }

  function answerChoice(choice: string) {
    if (!session || session.status !== 'unanswered') return
    const question = session.questions[session.index]
    const correct = choice === question.answer
    setSession({
      ...session,
      selected: choice,
      status: correct ? 'correct' : 'wrong',
      score: session.score + (correct ? 1 : 0),
    })
  }

  function answerRead() {
    if (!session || session.status !== 'unanswered') return
    const question = session.questions[session.index]
    if (question.kind !== 'read') return
    if (session.typed.trim().length === 0) return
    const correct = isCorrectAnswer(session.typed, question.answer)
    setSession({
      ...session,
      status: correct ? 'correct' : 'wrong',
      score: session.score + (correct ? 1 : 0),
    })
  }

  function nextQuestion() {
    if (!session || session.status === 'unanswered') return
    if (session.index + 1 >= session.questions.length) {
      setSession({ ...session, done: true })
      return
    }
    setSession({ ...session, index: session.index + 1, selected: null, typed: '', status: 'unanswered' })
  }

  /* ------------------------------- Overview ------------------------------- */
  if (view === null) {
    const languageLabel = LANGUAGE_META[language].label
    return (
      <div>
        <div className="mb-4 flex flex-col gap-3 rounded-2xl border-2 border-ink/10 bg-cream/70 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div>
            <p className="text-sm font-bold text-ink">Practice vocabulary</p>
            <p className="mt-0.5 text-xs leading-relaxed text-ink-soft">
              Recognize and Write cover the full 143-glyph chart. Read drills use short {languageLabel} words and
              syllables. The translator sandbox below accepts both languages.
            </p>
          </div>
          <LanguageSwitch value={language} onChange={setLanguage} label="Practice vocabulary language" className="self-start" />
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {ACTIVITIES.map((activity, activityIndex) => (
            <button
              key={activity.kind}
              type="button"
              onClick={() => startRound(activity.kind)}
              className="group flex flex-col rounded-3xl border-2 border-ink/12 bg-cream p-6 text-left transition-all duration-200 hover:-translate-y-1 hover:border-ink hover:shadow-hard"
            >
              <span className="flex items-center justify-between">
                <span className="grid h-11 w-11 place-items-center rounded-2xl border border-line bg-parchment text-ink transition-colors group-hover:border-ink group-hover:bg-gold-pale">
                  <activity.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="font-display text-sm font-semibold italic text-gold-deep">
                  Drill {String(activityIndex + 1).padStart(2, '0')}
                </span>
              </span>
              <span className="mt-5 block">
                <span className="block font-display text-2xl font-semibold leading-none tracking-tight text-ink">
                  {activity.title}
                </span>
                <span className="mt-1 block text-[0.7rem] font-bold uppercase tracking-[0.16em] text-ink-muted">
                  {activity.subtitle} · {ROUND_SIZE} questions
                </span>
              </span>
              <span className="mt-3 flex-1 text-sm leading-relaxed text-ink-soft">
                {activity.kind === 'read'
                  ? `Read a glyph or a short ${languageLabel} word and type its reading in Latin letters.`
                  : activity.blurb}
              </span>
              <span className="mt-5 flex items-center justify-between border-t border-dashed border-ink/15 pt-4">
                <Bb raw={activity.sample} className="text-3xl leading-none text-ink" />
                <span className="inline-flex items-center gap-1.5 text-sm font-bold text-gold-deep">
                  {activity.cta}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </span>
              </span>
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setView('sandbox')}
          className="group mt-4 flex w-full flex-col gap-5 rounded-3xl border-2 border-ink bg-ink p-6 text-left text-cream shadow-hard-gold transition-transform duration-200 hover:-translate-y-1 sm:flex-row sm:items-center sm:justify-between sm:p-8"
        >
          <span className="flex items-start gap-4">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl border border-gold-light/40 bg-cream/10 text-gold-light">
              <Languages className="h-5 w-5" aria-hidden="true" />
            </span>
            <span>
              <span className="block text-[0.68rem] font-bold uppercase tracking-[0.16em] text-gold-light">Free tool</span>
              <span className="mt-1 block font-display text-2xl font-semibold leading-tight tracking-tight">
                Translator sandbox
              </span>
              <span className="mt-1.5 block max-w-xl text-sm leading-relaxed text-cream/70">
                Type any Tagalog or English word or sentence and watch it turn into Baybayin live — or paste Baybayin
                script to read it back in Latin letters. See how hyphens, kudlit marks and final consonants behave as
                you experiment.
              </span>
            </span>
          </span>
          <span className="inline-flex shrink-0 items-center gap-2 self-start rounded-full bg-gold px-5 py-2.5 text-sm font-bold text-ink sm:self-auto">
            Open sandbox
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </span>
        </button>

        <p className="mt-5 inline-flex items-center gap-2 text-sm text-ink-muted">
          <Sparkles className="h-4 w-4 text-gold-deep" aria-hidden="true" />
          Practice rounds are never saved to your local records.
        </p>
      </div>
    )
  }

  /* ------------------------------- Sandbox -------------------------------- */
  if (view === 'sandbox') {
    return (
      <TranslatorSandbox
        eyebrow="Practice tool"
        title="Translator sandbox"
        description="Type Tagalog or English in Latin letters to turn it into Baybayin, or paste Baybayin script to read it back in Latin letters. There is no language switch here — the sandbox handles both. Numbers, punctuation and symbols stay intact. Nothing is saved — experiment freely."
        onBack={leaveActivity}
        backLabel="All activities"
      />
    )
  }

  /* ------------------------------ Round summary --------------------------- */
  if (!session) return null

  if (session.done) {
    const total = session.questions.length
    const summary = summaryFor(session.score, total)
    const activity = ACTIVITIES.find((item) => item.kind === session.kind)
    return (
      <div className="mx-auto max-w-2xl">
        <div className="animate-pop rounded-[2rem] border-2 border-ink bg-cream p-7 text-center shadow-hard sm:p-10">
          <span className="bb mx-auto grid h-20 w-20 place-items-center rounded-3xl border-2 border-ink bg-parchment text-[2.8rem] leading-none text-ink shadow-hard-sm">
            {toBaybayin('sa')}
          </span>
          <p className="eyebrow mt-6 text-gold-deep">Practice complete</p>
          <h2 className="mt-3 font-display text-3xl font-semibold leading-tight tracking-tight text-ink sm:text-4xl">
            {summary.title}
          </h2>
          <p className="mt-2 text-base text-ink-soft">{summary.note}</p>

          <div className="mt-7 grid grid-cols-3 gap-3">
            <div className="rounded-2xl border border-line bg-parchment/60 px-3 py-4">
              <p className="text-[0.64rem] font-bold uppercase tracking-wider text-ink-muted">Score</p>
              <p className="tabular mt-1 font-display text-3xl font-semibold leading-none text-ink">
                {session.score}
                <span className="text-lg text-ink-muted">/{total}</span>
              </p>
            </div>
            <div className="rounded-2xl border border-line bg-parchment/60 px-3 py-4">
              <p className="text-[0.64rem] font-bold uppercase tracking-wider text-ink-muted">Accuracy</p>
              <p className="tabular mt-1 font-display text-3xl font-semibold leading-none text-ink">
                {Math.round((session.score / Math.max(1, total)) * 100)}%
              </p>
            </div>
            <div className="rounded-2xl border border-line bg-parchment/60 px-3 py-4">
              <p className="text-[0.64rem] font-bold uppercase tracking-wider text-ink-muted">Drill</p>
              <p className="mt-1 font-display text-2xl font-semibold leading-none text-ink">{activity?.title}</p>
            </div>
          </div>

          <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
            <Button size="lg" onClick={() => startRound(session.kind)}>
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              Try again
            </Button>
            <Button variant="outline" size="lg" onClick={leaveActivity}>
              Choose another activity
            </Button>
          </div>
          <p className="mt-5 text-sm text-ink-soft">
            Ready for a scored round?{' '}
            <ButtonLink to="/play" variant="ghost" size="sm" className="px-2 underline decoration-gold/60 underline-offset-4">
              Play with a timer or five lives
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </ButtonLink>
          </p>
        </div>
      </div>
    )
  }

  /* -------------------------------- Question ------------------------------ */
  const question = session.questions[session.index]
  const answered = session.status !== 'unanswered'
  const isCorrect = session.status === 'correct'
  const isLast = session.index + 1 >= session.questions.length
  const currentActivity = ACTIVITIES.find((item) => item.kind === session.kind)
  const progress = ((session.index + (answered ? 1 : 0)) / session.questions.length) * 100

  function optionClass(option: string, answer: string): string {
    if (!answered) {
      return 'border-ink/15 bg-parchment/50 text-ink hover:-translate-y-0.5 hover:border-ink hover:bg-cream hover:shadow-hard-sm'
    }
    if (option === answer) return 'border-teal bg-teal text-cream'
    if (option === session?.selected) return 'border-clay bg-clay text-cream'
    return 'border-line bg-parchment/40 text-ink-muted opacity-60'
  }

  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={leaveActivity}
          className="inline-flex items-center gap-2 rounded-full border-2 border-ink/12 bg-cream px-4 py-2 text-sm font-bold text-ink-soft transition-colors hover:border-ink hover:text-ink"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          All activities
        </button>
        <div className="flex items-center gap-2 text-xs font-bold">
          <span className="rounded-full border border-ink/12 bg-cream px-3 py-1.5 text-ink">
            {currentActivity?.title} · {currentActivity?.subtitle}
          </span>
          <span className="rounded-full bg-ink px-3 py-1.5 text-cream">
            Question {session.index + 1} of {session.questions.length}
          </span>
        </div>
      </div>

      <div className="mt-4 flex items-center gap-3">
        <div className="h-2 flex-1 overflow-hidden rounded-full bg-line" aria-hidden="true">
          <div className="h-full rounded-full bg-gold transition-[width] duration-300" style={{ width: `${progress}%` }} />
        </div>
        <span className="tabular shrink-0 rounded-full border border-line bg-cream px-3 py-1 text-xs font-bold text-ink-soft">
          Score {session.score}
        </span>
      </div>

      <section
        key={`${session.kind}-${session.index}`}
        aria-label={`Practice question ${session.index + 1}`}
        className="mt-4 animate-fade-up rounded-[2rem] border-2 border-ink bg-cream p-5 shadow-hard sm:p-9"
      >
        {/* ------------------------------ Recognize ------------------------------ */}
        {question.kind === 'recognize' && (
          <>
            <p className="eyebrow text-gold-deep">What sound does this glyph make?</p>
            <div className="mt-6 flex justify-center">
              <div
                className={cn(
                  'grid h-36 w-36 place-items-center rounded-[2rem] border-2 bg-parchment shadow-hard-sm transition-colors sm:h-44 sm:w-44',
                  !answered ? 'border-ink' : isCorrect ? 'border-teal' : 'border-clay',
                )}
              >
                <span className="bb text-[4.5rem] leading-none text-ink sm:text-[5.5rem]">{question.glyph}</span>
                <span className="sr-only">Baybayin glyph</span>
              </div>
            </div>
            <div className="mt-8 grid gap-3 sm:grid-cols-2">
              {question.options.map((option) => (
                <button
                  key={option}
                  type="button"
                  disabled={answered}
                  onClick={() => answerChoice(option)}
                  className={cn(
                    'flex items-center justify-between gap-3 rounded-2xl border-2 px-5 py-4 text-left text-lg font-bold transition-all duration-150',
                    optionClass(option, question.answer),
                  )}
                >
                  {option}
                  {answered && option === question.answer && <Check className="h-5 w-5 shrink-0" strokeWidth={3} aria-hidden="true" />}
                  {answered && option === session.selected && option !== question.answer && (
                    <X className="h-5 w-5 shrink-0" strokeWidth={3} aria-hidden="true" />
                  )}
                </button>
              ))}
            </div>
          </>
        )}

        {/* -------------------------------- Write -------------------------------- */}
        {question.kind === 'write' && (
          <>
            <p className="eyebrow text-center text-gold-deep">Which glyph writes this sound?</p>
            <p className="mt-4 text-center font-display text-5xl font-semibold tracking-tight text-ink sm:text-6xl">
              {question.prompt}
            </p>
            <p className="mt-2 text-center text-sm text-ink-muted">Pick the Baybayin that matches.</p>
            <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {question.options.map((option, optionIndex) => (
                <button
                  key={option}
                  type="button"
                  disabled={answered}
                  aria-label={`Option ${LETTERS[optionIndex] ?? optionIndex + 1}`}
                  onClick={() => answerChoice(option)}
                  className={cn(
                    'relative flex h-28 items-center justify-center rounded-2xl border-2 transition-all duration-150 sm:h-32',
                    optionClass(option, question.answer),
                  )}
                >
                  <span className="bb text-[2.5rem] leading-none sm:text-[2.9rem]">{option}</span>
                  <span className="absolute left-3 top-2.5 text-[0.65rem] font-bold opacity-60">
                    {LETTERS[optionIndex] ?? optionIndex + 1}
                  </span>
                  {answered && option === question.answer && (
                    <Check className="absolute right-2.5 top-2.5 h-4 w-4" strokeWidth={3} aria-hidden="true" />
                  )}
                  {answered && option === session.selected && option !== question.answer && (
                    <X className="absolute right-2.5 top-2.5 h-4 w-4" strokeWidth={3} aria-hidden="true" />
                  )}
                </button>
              ))}
            </div>
          </>
        )}

        {/* -------------------------------- Read --------------------------------- */}
        {question.kind === 'read' && (
          <>
            <p className="eyebrow text-gold-deep">
              Type the {LANGUAGE_META[question.language].label} reading of this Baybayin
            </p>
            <div className="mt-5 flex min-h-[8.5rem] items-center justify-center rounded-2xl border border-dashed border-line bg-parchment/45 px-4 py-6 sm:min-h-[10rem]">
              <p
                className={cn(
                  'bb bb-wrap text-center leading-[1.8] text-ink',
                  question.id.startsWith('word-') ? 'text-[2.3rem] sm:text-[3rem]' : 'text-7xl sm:text-8xl sm:leading-[1.6]',
                )}
              >
                {question.glyph}
              </p>
            </div>
            <form
              className="mt-5 flex flex-col gap-3 sm:flex-row"
              onSubmit={(event) => {
                event.preventDefault()
                if (session.status === 'unanswered') answerRead()
                else nextQuestion()
              }}
            >
              <label htmlFor="practice-answer" className="sr-only">
                {LANGUAGE_META[question.language].label} reading in Latin letters
              </label>
              <input
                ref={readInputRef}
                id="practice-answer"
                type="text"
                value={session.typed}
                onChange={(event) => setSession({ ...session, typed: sanitizeTyped(event.target.value) })}
                onPaste={(event) => event.preventDefault()}
                readOnly={answered}
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="none"
                spellCheck={false}
                placeholder="Type what you read…"
                className={cn(
                  'min-w-0 flex-1 rounded-2xl border-2 bg-parchment/50 px-5 py-3.5 text-center text-lg font-semibold tracking-wide text-ink transition-colors placeholder:font-normal focus:outline-none sm:text-xl',
                  !answered ? 'border-ink/20 focus:border-ink' : isCorrect ? 'border-teal' : 'border-clay',
                )}
              />
              {!answered && (
                <Button type="submit" size="lg" disabled={session.typed.trim().length === 0} className="shrink-0">
                  Check answer
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              )}
            </form>
          </>
        )}

        {/* ------------------------------ Feedback ------------------------------- */}
        {answered && (
          <div
            className={cn(
              'mt-6 animate-fade-up rounded-2xl border-2 p-4 sm:p-5',
              isCorrect ? 'border-teal/25 bg-teal-pale/70' : 'border-clay/25 bg-clay-pale/80',
            )}
            role="status"
          >
            <p
              className={cn(
                'flex items-start gap-2 text-sm font-bold',
                isCorrect ? 'text-teal-deep' : 'text-clay-deep',
              )}
            >
              {isCorrect ? (
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              ) : (
                <XCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
              )}
              <span>
                {isCorrect
                  ? 'Tama! Correct.'
                  : question.kind === 'read'
                    ? `Not quite — the correct reading is “${question.display}”.`
                    : 'Not quite — the correct answer is highlighted above.'}
              </span>
            </p>
            <p className="mt-1.5 pl-7 text-sm leading-relaxed text-ink-soft">{question.explanation}</p>
          </div>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-ink-muted">
            {answered
              ? 'Read the explanation, then continue.'
              : question.kind === 'read'
                ? 'Type your answer and press Enter to check.'
                : 'Choose the best answer.'}
          </p>
          {answered && (
            <Button ref={nextButtonRef} onClick={nextQuestion} size="lg">
              {isLast ? 'See results' : 'Next question'}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          )}
        </div>
      </section>
    </div>
  )
}
