import { useState } from 'react'
import { Eye, EyeOff, Info, MousePointerClick } from 'lucide-react'
import { CHART_ROWS, MARK_INFO, type ChartCell } from '../../data/chart'
import { cn } from '../../lib/utils'
import { Bb } from '../ui/BaybayinText'

const ROW_LEGEND = [
  { key: 'base', label: 'Row 1 · Basic form', effect: 'inherent vowel a' },
  { key: 'above', label: 'Row 2 · Kudlit above', effect: 'vowel e / i' },
  { key: 'below', label: 'Row 3 · Kudlit below', effect: 'vowel o / u' },
  { key: 'final', label: 'Row 4 · Krus-kudlit below', effect: 'vowel cancelled — final consonant' },
]

/** Interactive recreation of the Baybayin chart. Click any glyph to inspect its rule and code point. */
export function ChartTable() {
  const [selected, setSelected] = useState<ChartCell | null>(null)
  const [hideLatin, setHideLatin] = useState(false)

  function renderCell(cell: ChartCell) {
    const active = selected?.id === cell.id
    return (
      <button
        key={cell.id}
        type="button"
        aria-pressed={active}
        aria-label={`${cell.latin}: ${cell.rule}`}
        onClick={() => setSelected(active ? null : cell)}
        className={cn(
          'group flex min-w-0 flex-col items-center justify-center gap-1.5 rounded-xl px-0 py-2.5 transition-colors sm:py-3',
          active ? 'bg-gold-pale shadow-[inset_0_0_0_2px_var(--color-ink)]' : 'hover:bg-gold-pale/60',
        )}
      >
        <span className="bb text-[1.85rem] leading-none text-ink sm:text-[2.2rem]">{cell.glyph}</span>
        <span
          aria-hidden={hideLatin ? true : undefined}
          className={cn(
            'max-w-full truncate text-[0.6rem] font-bold leading-none text-ink-soft',
            hideLatin && 'opacity-0 select-none',
          )}
        >
          {cell.latin}
        </span>
      </button>
    )
  }

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <p className="inline-flex items-center gap-2 text-sm text-ink-soft">
          <MousePointerClick className="h-4 w-4 shrink-0 text-gold-deep" aria-hidden="true" />
          Tap or click any glyph to see how it is built.
        </p>
        <button
          type="button"
          aria-pressed={hideLatin}
          onClick={() => setHideLatin((value) => !value)}
          className={cn(
            'inline-flex items-center gap-2 rounded-full border-2 px-4 py-2 text-xs font-bold transition-colors',
            hideLatin
              ? 'border-ink bg-ink text-cream'
              : 'border-ink/15 bg-cream text-ink-soft hover:border-ink hover:text-ink',
          )}
        >
          {hideLatin ? <Eye className="h-4 w-4" aria-hidden="true" /> : <EyeOff className="h-4 w-4" aria-hidden="true" />}
          {hideLatin ? 'Show Latin labels' : 'Hide Latin labels to self-test'}
        </button>
      </div>

      <div className="overflow-hidden rounded-[1.75rem] border-2 border-ink bg-cream shadow-hard">
        <div className="overflow-x-auto scroll-thin">
          <div className="min-w-[800px] px-3 py-2 sm:px-5 sm:py-3">
            {CHART_ROWS.map((row, rowIndex) => (
              <div key={row.key} className={cn(rowIndex > 0 && 'border-t-2 border-ink/80')}>
                <div className="grid grid-cols-[repeat(16,minmax(0,1fr))] items-stretch">
                  {row.lead ? renderCell(row.lead) : <span aria-hidden="true" className="block" />}
                  {row.consonants.map((cell) => renderCell(cell))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Inspector */}
        <div className="border-t-2 border-ink/80 bg-parchment/70 px-5 py-4 sm:px-6">
          {selected ? (
            <div className="flex animate-fade-up items-center gap-4">
              <span className="bb grid h-16 w-16 shrink-0 place-items-center rounded-2xl border-2 border-ink bg-cream text-[2.35rem] leading-none text-ink shadow-hard-sm">
                {selected.glyph}
              </span>
              <div className="min-w-0">
                <p className="font-display text-xl font-semibold leading-tight text-ink">{selected.latin}</p>
                <p className="mt-0.5 text-sm leading-snug text-ink-soft">{selected.rule}</p>
                <p className="mt-1 text-xs font-bold uppercase tracking-wider text-ink-muted">{selected.unicode}</p>
              </div>
            </div>
          ) : (
            <div className="flex items-start gap-3 text-sm text-ink-soft">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold-deep" aria-hidden="true" />
              <p>
                Four rows, one set of consonants: basic <span className="font-bold text-ink">a</span>, kudlit above for{' '}
                <span className="font-bold text-ink">e / i</span>, kudlit below for{' '}
                <span className="font-bold text-ink">o / u</span>, and the krus-kudlit below to cancel the vowel. The first
                column holds the independent vowel glyphs.
              </p>
            </div>
          )}
        </div>
      </div>

      <p className="mt-2 text-center text-xs text-ink-muted sm:hidden">Swipe the chart sideways to see all 16 columns →</p>

      {/* Legend */}
      <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {ROW_LEGEND.map((row) => (
          <li key={row.key} className="rounded-xl border border-line bg-parchment/50 px-3.5 py-2.5">
            <p className="text-xs font-bold text-ink">{row.label}</p>
            <p className="mt-0.5 text-xs text-ink-soft">{row.effect}</p>
          </li>
        ))}
      </ul>

      <div className="mt-3 flex flex-wrap gap-2">
        {Object.values(MARK_INFO).map((mark) => (
          <span
            key={mark.name}
            className="inline-flex items-center gap-2 rounded-full border border-line bg-cream px-3 py-1.5 text-xs text-ink-soft"
          >
            <Bb raw={`\u170A${mark.glyph}`} className="text-xl leading-[1.4] text-ink" aria-hidden="true" />
            <span>
              <span className="font-bold text-ink">{mark.name}</span> · {mark.effect} · {mark.unicode}
            </span>
          </span>
        ))}
      </div>
    </div>
  )
}
