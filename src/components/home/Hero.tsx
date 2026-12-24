import { ArrowRight, ArrowUpRight, BookOpen } from 'lucide-react'
import { Link } from 'react-router-dom'
import { CHART_ROWS } from '../../data/chart'
import { toBaybayin } from '../../lib/baybayin'
import { Bb } from '../ui/BaybayinText'
import { ButtonLink } from '../ui/Button'

const SALAMAT = toBaybayin('salamat')

/** A compact ten-glyph preview of the modern chart, including the new consonants. */
const ART_KEYS = ['b', 'c', 'f', 'j', 'ñ', 'ng', 'q', 'v', 'x', 'z']
const ART_GLYPHS = ART_KEYS.flatMap((key) => {
  const row = CHART_ROWS.find((item) => item.key === key)
  return row ? [row.cells[0]] : []
})

function HeroArt() {
  return (
    <div className="relative mx-auto h-[31rem] w-full max-w-[34rem] select-none sm:h-[35rem]">
      {/* Ornamental rings */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[21rem] w-[21rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-gold/50 sm:h-[25rem] sm:w-[25rem]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[17rem] w-[17rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold-light/25 blur-3xl"
      />

      {/* Main chart card */}
      <Link
        to={{ pathname: '/lessons/the-chart', hash: '#baybayin-chart' }}
        aria-label="Open the full Modern Baybayin chart"
        className="group absolute left-1/2 top-1/2 w-[86%] -translate-x-1/2 -translate-y-1/2 -rotate-[2.5deg] cursor-pointer rounded-[28px] border-2 border-ink bg-cream p-3.5 shadow-hard-gold transition-shadow duration-200 hover:shadow-[7px_7px_0_0_var(--color-gold)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold-deep sm:p-5"
      >
        <div className="flex items-center justify-between gap-2 sm:gap-3">
          <span className="eyebrow whitespace-nowrap text-[0.62rem] tracking-[0.12em] text-gold-deep sm:text-[0.72rem] sm:tracking-[0.18em]">
            Modern Baybayin
          </span>
          <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full border-2 border-ink bg-gold px-2 py-1 text-[0.58rem] font-bold uppercase tracking-[0.08em] text-ink shadow-[2px_2px_0_0_var(--color-ink)] transition-all duration-200 group-hover:-translate-y-0.5 group-hover:shadow-[4px_4px_0_0_var(--color-ink)] sm:gap-1.5 sm:px-3 sm:py-1.5 sm:text-[0.65rem] sm:tracking-[0.12em]">
            Chart preview
            <ArrowUpRight className="h-3 w-3 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
          </span>
        </div>

        <div className="mt-3 grid grid-cols-5 gap-1.5 sm:gap-2">
          {ART_GLYPHS.map((cell) => (
            <div
              key={cell.id}
              className="flex flex-col items-center rounded-xl border border-line/80 bg-parchment/70 pb-1.5 pt-2 sm:pt-2.5"
            >
              <span className="bb text-[1.75rem] leading-none text-ink sm:text-[2.1rem]">{cell.glyph}</span>
              <span className="mt-1 text-[0.6rem] font-bold text-ink-muted sm:text-[0.68rem]">{cell.latin}</span>
            </div>
          ))}
        </div>

        <div className="mt-3 border-t border-dashed border-ink/15 pt-3 text-center">
          <p className="bb text-[1.75rem] leading-none text-ink sm:text-[2.2rem] xl:text-[2.5rem]">
            <Bb latin="baybayin" />
          </p>
          <p className="mt-1.5 text-[0.62rem] font-semibold uppercase tracking-[0.12em] text-ink-muted sm:text-[0.68rem] sm:tracking-[0.16em]">
            bay·ba·yin — the name of the script
          </p>
        </div>
      </Link>

      {/* Floating rule cards */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-0 flex rotate-[3deg] items-center gap-2.5 rounded-2xl border-2 border-ink bg-ink px-3 py-2.5 text-cream shadow-hard-white motion-safe:animate-float sm:gap-3 sm:px-4"
      >
        <Bb latin="be" className="text-[2rem] leading-none text-gold-light sm:text-[2.3rem]" />
        <span>
          <span className="block text-[0.7rem] font-bold uppercase tracking-wider text-gold-light">Four vowel marks</span>
          <span className="block text-xs font-semibold text-cream/85">be · bi · bo · bu</span>
        </span>
      </div>

      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 flex -rotate-[3deg] items-center gap-2.5 rounded-2xl border-2 border-ink bg-gold px-3 py-2.5 text-ink shadow-hard motion-safe:animate-float-late sm:gap-3 sm:px-4"
      >
        <Bb latin="b" className="text-[2rem] leading-none sm:text-[2.3rem]" />
        <span>
          <span className="block text-[0.7rem] font-bold uppercase tracking-wider text-ink/65">X kudlit below</span>
          <span className="block text-xs font-bold text-ink">ba → b (vowel cancelled)</span>
        </span>
      </div>
    </div>
  )
}

export function Hero() {
  return (
    <section id="home" className="grain relative overflow-hidden scroll-mt-24">
      <div
        aria-hidden="true"
        className="dot-grid pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_top_right,black,transparent_65%)]"
      />
      <div
        aria-hidden="true"
        className="bb pointer-events-none absolute -bottom-16 -left-10 hidden text-[15rem] leading-none text-ink/[0.045] select-none xl:block"
      >
        {SALAMAT}
      </div>

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 pb-16 pt-12 sm:px-8 sm:pb-20 sm:pt-16 lg:grid-cols-[1.06fr_0.94fr] lg:gap-8 lg:pb-24 lg:pt-20">
        <div className="max-w-2xl">
          <h1 className="font-display text-[2.9rem] font-semibold leading-[0.97] tracking-[-0.03em] text-ink text-balance sm:text-6xl xl:text-[4.35rem]">
            Type<span className="italic text-gold-deep">Baybayin</span>
          </h1>
          <p className="mt-4 font-display text-2xl font-medium italic leading-tight text-gold-deep sm:text-[1.9rem]">
            Learn Baybayin, read the islands.
          </p>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-ink-soft text-pretty sm:text-lg">
            TypeBaybayin is a free, interactive place to learn the script of the pre-colonial Philippines. Study how
            its characters and writing rules work, then test your reading by translating Baybayin into Tagalog or
            English words, phrases, sentences and paragraphs.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <ButtonLink to="/play" size="lg">
              Play
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </ButtonLink>
            <ButtonLink to="/lessons" variant="outline" size="lg">
              <BookOpen className="h-5 w-5" aria-hidden="true" />
              Lessons
            </ButtonLink>
          </div>

          <dl className="mt-10 grid max-w-lg grid-cols-3 divide-x divide-line border-y border-line/80 py-4">
            <div className="pr-3">
              <dt className="text-[0.68rem] font-bold uppercase tracking-[0.14em] text-ink-muted">The alphabet</dt>
              <dd className="mt-1 font-display text-2xl font-semibold text-ink sm:text-3xl">
                28 <span className="font-sans text-sm font-semibold text-ink-soft">letters</span>
              </dd>
            </div>
            <div className="px-4">
              <dt className="text-[0.68rem] font-bold uppercase tracking-[0.14em] text-ink-muted">Guess &amp; translate</dt>
              <dd className="mt-1 font-display text-2xl font-semibold text-ink sm:text-3xl">
                4 <span className="font-sans text-sm font-semibold text-ink-soft">modes</span>
              </dd>
            </div>
            <div className="pl-4">
              <dt className="text-[0.68rem] font-bold uppercase tracking-[0.14em] text-ink-muted">Beat the clock</dt>
              <dd className="mt-1 font-display text-2xl font-semibold text-ink sm:text-3xl">
                5 <span className="font-sans text-sm font-semibold text-ink-soft">timer options</span>
              </dd>
            </div>
          </dl>
        </div>

        <HeroArt />
      </div>
    </section>
  )
}
