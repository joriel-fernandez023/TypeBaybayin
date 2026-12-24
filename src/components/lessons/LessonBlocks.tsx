import { ArrowRight, Info, Lightbulb, TriangleAlert } from 'lucide-react'
import type { LessonBlock } from '../../data/lessons'
import { cn } from '../../lib/utils'
import { Bb, RichText } from '../ui/BaybayinText'
import { ChartTable } from './ChartTable'

const CALLOUT = {
  tip: {
    wrap: 'border-teal/25 bg-teal-pale/60',
    icon: Lightbulb,
    accent: 'text-teal-deep',
  },
  note: {
    wrap: 'border-gold/45 bg-gold-pale/55',
    icon: Info,
    accent: 'text-gold-deep',
  },
  warn: {
    wrap: 'border-clay/30 bg-clay-pale/70',
    icon: TriangleAlert,
    accent: 'text-clay-deep',
  },
} as const

export function LessonBlocks({ blocks }: { blocks: LessonBlock[] }) {
  return (
    <div className="space-y-6">
      {blocks.map((block, index) => {
        const key = `${block.kind}-${index}`
        switch (block.kind) {
          case 'p':
            return (
              <p key={key} className="text-[1.02rem] leading-[1.85] text-ink-soft text-pretty">
                <RichText text={block.text} />
              </p>
            )
          case 'heading':
            return (
              <h3
                key={key}
                className="flex items-center gap-3 pt-3 font-display text-2xl font-semibold tracking-tight text-ink"
              >
                <span className="h-5 w-1 rounded-full bg-gold" aria-hidden="true" />
                {block.text}
              </h3>
            )
          case 'list':
            return (
              <ul key={key} className="space-y-3.5">
                {block.items.map((item, itemIndex) => (
                  <li key={itemIndex} className="flex items-start gap-3.5">
                    <span className="mt-[0.55rem] h-2 w-2 shrink-0 rotate-45 bg-gold" aria-hidden="true" />
                    <span className="text-[1.02rem] leading-[1.8] text-ink-soft">
                      <RichText text={item} />
                    </span>
                  </li>
                ))}
              </ul>
            )
          case 'chart':
            return (
              <div key={key} id="baybayin-chart" className="scroll-mt-24 py-2 lg:scroll-mt-28">
                <ChartTable />
              </div>
            )
          case 'examples':
            return (
              <div key={key} className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {block.items.map((item, itemIndex) => (
                  <figure
                    key={`${item.latin}-${itemIndex}`}
                    className="@container group flex min-w-0 flex-col items-center justify-center rounded-2xl border-2 border-ink/10 bg-parchment/55 px-4 pb-4 pt-5 text-center transition-all hover:-translate-y-0.5 hover:border-ink hover:bg-cream hover:shadow-hard-sm"
                  >
                    <Bb
                      latin={item.latin}
                      className="bb-example text-ink transition-transform group-hover:scale-[1.04]"
                    />
                    <figcaption className="mt-1">
                      <span className="block font-display text-lg font-semibold leading-tight text-ink">
                        {item.label ?? item.latin}
                      </span>
                      {item.note && <span className="mt-1 block text-xs leading-relaxed text-ink-muted">{item.note}</span>}
                    </figcaption>
                  </figure>
                ))}
              </div>
            )
          case 'callout': {
            const style = CALLOUT[block.tone]
            const Icon = style.icon
            return (
              <aside key={key} className={cn('flex items-start gap-3.5 rounded-2xl border-2 p-4 sm:p-5', style.wrap)}>
                <Icon className={cn('mt-0.5 h-5 w-5 shrink-0', style.accent)} aria-hidden="true" />
                <div>
                  {block.title && (
                    <p className={cn('font-display text-lg font-semibold leading-tight', style.accent)}>{block.title}</p>
                  )}
                  <p className="mt-1.5 text-[0.95rem] leading-relaxed text-ink-soft">
                    <RichText text={block.text} />
                  </p>
                </div>
              </aside>
            )
          }
          case 'rules':
            return (
              <div key={key} className="grid gap-3 sm:grid-cols-2">
                {block.items.map((rule) => (
                  <article key={rule.title} className="rounded-2xl border-2 border-ink/10 bg-parchment/55 p-5">
                    <div className="flex items-center justify-between gap-3">
                      <h4 className="font-display text-lg font-semibold leading-tight text-ink">{rule.title}</h4>
                      <ArrowRight className="h-4 w-4 shrink-0 text-gold-deep" aria-hidden="true" />
                    </div>
                    <div className="mt-3 flex items-center gap-3 rounded-xl bg-cream px-3 py-2.5">
                      <Bb latin={rule.example} className="text-2xl leading-[1.6] text-ink" />
                      <span className="text-sm font-bold text-ink-soft">{rule.result}</span>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-ink-soft">{rule.text}</p>
                  </article>
                ))}
              </div>
            )
          case 'r-table':
            return (
              <div key={key} className="overflow-hidden rounded-2xl border-2 border-ink/10 bg-cream">
                <div className="hidden grid-cols-[0.8fr_1fr_1fr_1.6fr] gap-3 bg-ink px-4 py-3 text-[0.68rem] font-bold uppercase tracking-wider text-cream sm:grid">
                  <span>Sound</span>
                  <span>Traditional</span>
                  <span>Modern</span>
                  <span>How it works</span>
                </div>
                <div className="divide-y divide-line/70">
                  {block.rows.map((row) => (
                    <div
                      key={row.sound}
                      className="grid gap-3 px-4 py-4 sm:grid-cols-[0.8fr_1fr_1fr_1.6fr] sm:items-center"
                    >
                      <p className="font-display text-lg font-semibold leading-tight text-ink">{row.sound}</p>
                      {(['traditional', 'modern'] as const).map((column) => (
                        <div key={column} className="min-w-0">
                          <p className="mb-1 text-[0.62rem] font-bold uppercase tracking-wider text-ink-muted sm:hidden">
                            {column === 'traditional' ? 'Traditional' : 'Modern'}
                          </p>
                          <div className="flex flex-wrap items-center gap-1.5">
                            {row[column].map((glyph, glyphIndex) => (
                              <span
                                key={`${row.sound}-${column}-${glyphIndex}`}
                                className="inline-flex items-center gap-1.5"
                              >
                                {glyphIndex > 0 && (
                                  <span className="text-sm font-bold text-ink-muted" aria-hidden="true">
                                    /
                                  </span>
                                )}
                                <Bb
                                  raw={glyph}
                                  aria-hidden="true"
                                  className={cn(
                                    'text-[1.55rem] leading-[1.6]',
                                    column === 'modern' ? 'text-ink' : 'text-ink-muted',
                                  )}
                                />
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                      <p className="text-sm leading-relaxed text-ink-soft">{row.how}</p>
                    </div>
                  ))}
                </div>
              </div>
            )
          default:
            return null
        }
      })}
    </div>
  )
}
