import { useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, CheckCircle2, Clock, Sparkles } from 'lucide-react'
import { Link, Navigate, useLocation, useParams } from 'react-router-dom'
import { LessonBlocks } from '../components/lessons/LessonBlocks'
import { PracticePanel } from '../components/lessons/PracticePanel'
import { LessonsHeader } from '../components/layout/LessonsHeader'
import { Button, ButtonLink } from '../components/ui/Button'
import { LESSONS } from '../data/lessons'
import { cn } from '../lib/utils'

const PROGRESS_KEY = 'typebaybayin.lessons.v1'

function loadProgress(): string[] {
  try {
    const raw = window.localStorage.getItem(PROGRESS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    return Array.isArray(parsed) ? parsed.filter((value): value is string => typeof value === 'string') : []
  } catch {
    return []
  }
}

function saveProgress(ids: string[]): void {
  try {
    window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(ids))
  } catch {
    // Lesson progress is a convenience; ignore storage failures.
  }
}

export function LessonsPage() {
  const { lessonId } = useParams<{ lessonId?: string }>()
  const location = useLocation()
  const isPractice = location.pathname.replace(/\/+$/, '').endsWith('/practice')
  const [completed, setCompleted] = useState<string[]>(() => loadProgress())

  useEffect(() => {
    saveProgress(completed)
  }, [completed])

  const requestedLesson = lessonId ? LESSONS.find((lesson) => lesson.id === lessonId) : undefined
  const activeLesson = isPractice ? null : (requestedLesson ?? LESSONS[0])
  const activeIndex = activeLesson ? LESSONS.indexOf(activeLesson) : -1
  const completedCount = LESSONS.filter((lesson) => completed.includes(lesson.id)).length

  if (!isPractice && lessonId && !requestedLesson) {
    return <Navigate to="/lessons" replace />
  }

  function toggleLesson(id: string) {
    setCompleted((previous) => (previous.includes(id) ? previous.filter((item) => item !== id) : [...previous, id]))
  }

  return (
    <>
      <LessonsHeader isPractice={isPractice} completedCount={completedCount} totalLessons={LESSONS.length} />

      {/* Page header */}
      <section className="relative overflow-hidden border-b border-line bg-parchment-deep/70">
        <div aria-hidden="true" className="weave absolute inset-0 opacity-70" />
        <div className="relative mx-auto max-w-7xl px-5 pb-9 pt-10 sm:px-8 sm:pb-10 sm:pt-14">
          <div className="max-w-2xl">
            <p className="eyebrow inline-flex items-center gap-2.5 text-gold-deep">
              <span className="h-px w-7 bg-gold-deep/60" aria-hidden="true" />
              {isPractice ? 'Practice mode' : 'Baybayin'}
            </p>
            <h1 className="mt-4 font-display text-4xl font-semibold leading-[1.02] tracking-[-0.03em] text-ink text-balance sm:text-5xl">
              {isPractice ? (
                <>
                  Practise without the <em className="italic text-gold-deep">pressure</em>
                </>
              ) : (
                <em className="italic text-gold-deep">Lessons</em>
              )}
            </h1>
            <p className="mt-3 text-base leading-relaxed text-ink-soft sm:text-[1.05rem]">
              {isPractice
                ? 'Three untimed drills with instant feedback and explanations, plus a free translator sandbox. Read drills can use Tagalog or English vocabulary. Practice never affects your local records — it is just you, the glyphs, and room to make mistakes.'
                : 'Learn to read and write Baybayin in nine short lessons, from what the script is to reading whole sentences and spelling English words. When you are ready, open Practice for untimed drills with instant feedback.'}
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:py-12">
        {isPractice || !activeLesson ? (
          <div className="mx-auto max-w-5xl">
            <PracticePanel />
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[19rem_minmax(0,1fr)]">
            {/* Sidebar */}
            <aside className="min-w-0 lg:sticky lg:top-24 lg:self-start">
              <div className="rounded-3xl border-2 border-ink/10 bg-cream p-4 sm:p-5">
                <div className="flex items-center justify-between px-1">
                  <p className="eyebrow text-[0.64rem] text-ink-muted">Your lessons</p>
                  <p className="tabular text-xs font-bold text-ink-soft">
                    {completedCount} / {LESSONS.length} learned
                  </p>
                </div>
                <div className="mt-3 h-2 overflow-hidden rounded-full bg-line" aria-hidden="true">
                  <div
                    className="h-full rounded-full bg-teal transition-[width] duration-300"
                    style={{ width: `${(completedCount / LESSONS.length) * 100}%` }}
                  />
                </div>

                <nav aria-label="Lessons" className="mt-4">
                  <ol className="flex gap-2 overflow-x-auto scroll-thin pb-1 lg:flex-col lg:gap-1 lg:overflow-visible lg:pb-0">
                    {LESSONS.map((lesson) => {
                      const active = activeLesson.id === lesson.id
                      const isDone = completed.includes(lesson.id)
                      return (
                        <li key={lesson.id} className="shrink-0 lg:shrink">
                          <Link
                            to={`/lessons/${lesson.id}`}
                            aria-current={active ? 'page' : undefined}
                            className={cn(
                              'flex items-center gap-3 rounded-2xl border-2 px-3 py-2.5 transition-colors',
                              active
                                ? 'border-ink bg-ink text-cream'
                                : 'border-transparent text-ink hover:border-line hover:bg-parchment/60',
                            )}
                          >
                            <span
                              className={cn(
                                'tabular grid h-8 w-8 shrink-0 place-items-center rounded-xl border text-xs font-bold',
                                active
                                  ? 'border-gold-light/40 bg-cream/10 text-gold-light'
                                  : isDone
                                    ? 'border-teal/30 bg-teal-pale text-teal-deep'
                                    : 'border-line bg-parchment text-ink-soft',
                              )}
                            >
                              {isDone && !active ? <Check className="h-4 w-4" strokeWidth={3} aria-hidden="true" /> : lesson.number}
                            </span>
                            <span className="min-w-0">
                              <span className="block whitespace-nowrap text-sm font-bold leading-tight lg:whitespace-normal">
                                {lesson.title}
                              </span>
                              <span
                                className={cn(
                                  'mt-0.5 hidden text-[0.68rem] font-semibold lg:block',
                                  active ? 'text-cream/60' : 'text-ink-muted',
                                )}
                              >
                                {lesson.minutes} min read{isDone ? ' · learned' : ''}
                              </span>
                            </span>
                          </Link>
                        </li>
                      )
                    })}
                  </ol>
                </nav>
              </div>

              <div className="mt-4 hidden rounded-3xl border-2 border-ink bg-ink p-5 text-cream shadow-hard-gold lg:block">
                <p className="eyebrow text-gold-light">Practice</p>
                <p className="mt-2 font-display text-xl font-semibold leading-tight">
                  Ready to drill what you&apos;ve learned?
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-cream/70">
                  Untimed exercises with instant explanations. Nothing is recorded.
                </p>
                <ButtonLink to="/lessons/practice" size="sm" className="mt-4">
                  Open practice
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </ButtonLink>
              </div>
            </aside>

            {/* Lesson article */}
            <article className="min-w-0">
              <div className="rounded-[2rem] border-2 border-ink/12 bg-cream p-5 shadow-hard sm:p-9">
                <header className="border-b border-dashed border-ink/15 pb-6">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                    <span className="rounded-full bg-ink px-3 py-1.5 text-cream">
                      Lesson {activeLesson.number} of {LESSONS.length}
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-parchment px-3 py-1.5 text-ink-soft">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      {activeLesson.minutes} min read
                    </span>
                    {completed.includes(activeLesson.id) && (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-pale px-3 py-1.5 text-teal-deep">
                        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Learned
                      </span>
                    )}
                  </div>
                  <h2 className="mt-4 font-display text-3xl font-semibold leading-[1.05] tracking-tight text-ink sm:text-4xl">
                    {activeLesson.title}
                  </h2>
                  <p className="mt-2 text-base text-ink-soft sm:text-lg">{activeLesson.tagline}</p>
                </header>

                <div className="mt-6">
                  <LessonBlocks blocks={activeLesson.blocks} />
                </div>

                <footer className="mt-9 flex flex-col gap-3 border-t border-dashed border-ink/15 pt-6 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-wrap items-center gap-2.5">
                    {activeIndex > 0 && (
                      <ButtonLink to={`/lessons/${LESSONS[activeIndex - 1].id}`} variant="soft" size="md">
                        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                        Previous
                      </ButtonLink>
                    )}
                    <ButtonLink to="/lessons/practice" variant="soft" size="md">
                      <Sparkles className="h-4 w-4 text-gold-deep" aria-hidden="true" />
                      Practice
                    </ButtonLink>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <Button
                      variant={completed.includes(activeLesson.id) ? 'dark' : 'outline'}
                      size="md"
                      aria-pressed={completed.includes(activeLesson.id)}
                      onClick={() => toggleLesson(activeLesson.id)}
                    >
                      {completed.includes(activeLesson.id) ? (
                        <CheckCircle2 className="h-4 w-4 text-gold-light" aria-hidden="true" />
                      ) : (
                        <Check className="h-4 w-4" aria-hidden="true" />
                      )}
                      {completed.includes(activeLesson.id) ? 'Learned' : 'Mark as learned'}
                    </Button>
                    {activeIndex < LESSONS.length - 1 && (
                      <ButtonLink to={`/lessons/${LESSONS[activeIndex + 1].id}`} size="md">
                        Next lesson
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </ButtonLink>
                    )}
                  </div>
                </footer>
              </div>
            </article>
          </div>
        )}
      </div>
    </>
  )
}
