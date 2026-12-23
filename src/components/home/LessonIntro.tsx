import { ArrowRight, Languages, LayoutGrid, PenLine, ScrollText } from 'lucide-react'
import { CHART_ROWS, INDEPENDENT_VOWEL_CELLS } from '../../data/chart'
import { LESSONS } from '../../data/lessons'
import { Bb } from '../ui/BaybayinText'
import { ButtonLink } from '../ui/Button'
import { SectionHeading } from '../ui/SectionHeading'

const TOPICS = [
  {
    number: '01',
    icon: ScrollText,
    title: 'The script & its story',
    body: 'Where Baybayin came from, why it is called an abugida, and how it survived from the pre-colonial era to today.',
    lessonId: 'what-is-baybayin',
    sample: 'wika',
  },
  {
    number: '02',
    icon: LayoutGrid,
    title: 'The chart: 28 letters',
    body: 'Five distinct vowels and twenty-three consonants from Ba to Za, each consonant with six forms. Tap any glyph in the interactive chart to see how it is built.',
    lessonId: 'the-chart',
    sample: 'baybayin',
  },
  {
    number: '03',
    icon: PenLine,
    title: 'The writing rules',
    body: 'The built-in a, four distinct vowel marks, the x-shaped kudlit for final consonants, the modern R, and independent vowels — each with worked examples.',
    lessonId: 'kudlit',
    sample: 'bundok',
  },
  {
    number: '04',
    icon: Languages,
    title: 'New letters & English',
    body: 'Write C, F, J, Ñ, Q, V, X and Z, spell English words letter by letter, and read whole sentences in either Tagalog or English.',
    lessonId: 'new-letters-english',
    sample: 'zebra',
  },
]

export function LessonIntro() {
  const baseRow = CHART_ROWS[0]
  return (
    <section id="lessons" className="relative scroll-mt-24 overflow-hidden border-y border-line bg-parchment-deep/70">
      <div aria-hidden="true" className="weave absolute inset-0 opacity-70" />

      <div className="relative mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-24">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            eyebrow="Lessons"
            title={
              <>
                Start with the basics of <em className="italic text-gold-deep">Baybayin writing</em>
              </>
            }
            description="Nine short, friendly lessons explain what the script is and how its writing system works. Learn the five vowels and twenty-three consonants, the four distinct vowel marks, the x-shaped vowel killer, the modern R, and how to spell Tagalog and English words — then head to the lesson page to study and practise."
          />
          <ButtonLink to="/lessons" size="lg" variant="dark" className="self-start">
            Lessons
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </ButtonLink>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {TOPICS.map((topic) => {
            const lesson = LESSONS.find((item) => item.id === topic.lessonId)
            return (
              <article
                key={topic.number}
                className="group flex flex-col rounded-3xl border-2 border-ink/10 bg-cream p-5 transition-all duration-200 hover:-translate-y-1 hover:border-ink hover:shadow-hard sm:p-6"
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-lg font-semibold italic text-gold-deep">{topic.number}</span>
                  <span className="grid h-10 w-10 place-items-center rounded-xl border border-line bg-parchment text-ink transition-colors group-hover:border-ink group-hover:bg-gold-pale">
                    <topic.icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                </div>
                <h3 className="mt-5 font-display text-[1.35rem] font-semibold leading-tight tracking-tight text-ink">
                  {topic.title}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-soft">{topic.body}</p>
                <div className="mt-5 flex items-center justify-between border-t border-dashed border-ink/15 pt-4">
                  <span className="text-xs font-bold uppercase tracking-wider text-ink-muted">
                    {lesson ? `Lesson ${lesson.number} · ${lesson.minutes} min` : 'Lesson'}
                  </span>
                  <Bb latin={topic.sample} className="text-xl leading-none text-ink" />
                </div>
              </article>
            )
          })}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 rounded-2xl border border-line bg-cream/80 px-5 py-4">
          <p className="eyebrow mr-1 shrink-0 text-[0.66rem] text-ink-muted">Independent vowels</p>
          {INDEPENDENT_VOWEL_CELLS.map((cell) => (
            <span key={cell.id} className="inline-flex items-baseline gap-1.5">
              <Bb raw={cell.glyph} className="text-2xl leading-none text-ink" />
              <span className="text-xs font-bold text-ink-muted">{cell.latin}</span>
            </span>
          ))}
          <span className="h-5 w-px bg-line" aria-hidden="true" />
          <p className="eyebrow mr-1 shrink-0 text-[0.66rem] text-ink-muted">Ba row</p>
          {baseRow.cells.map((cell) => (
            <span key={cell.id} className="inline-flex items-baseline gap-1.5">
              <Bb raw={cell.glyph} className="text-2xl leading-none text-ink" />
              <span className="text-xs font-bold text-ink-muted">{cell.latin}</span>
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
