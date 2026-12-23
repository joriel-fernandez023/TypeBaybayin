import { useState } from 'react'
import { Eye, EyeOff, Info, MousePointerClick } from 'lucide-react'
import {
  CHART_COLUMNS,
  CHART_ROWS,
  FORM_META,
  INDEPENDENT_VOWEL_CELLS,
  type ChartCell,
} from '../../data/chart'
import { cn } from '../../lib/utils'
import { Bb } from '../ui/BaybayinText'

/** Interactive recreation of the Modern Baybayin chart: 6 columns × 24 rows. */
export function ChartTable() {
  const [selected, setSelected] = useState<ChartCell | null>(null)
  const [hideLatin, setHideLatin] = useState(false)

  function renderCell(cell: ChartCell, label?: string) {
    const active = selected?.id === cell.id
    return (
      <button
        key={cell.id}
        type="button"
        aria-pressed={active}
        aria-label={`${label ?? cell.latin}: ${cell.rule}`}
        onClick={() => setSelected(active ? null : cell)}
        className={cn(
          'group flex min-w-0 flex-col items-center justify-center gap-1 px-0.5 py-2 transition-colors sm:gap-1.5 sm:py-2.5',
          active ? 'bg-gold-pale shadow-[inset_0_0_0_2px_var(--color-ink)]' : 'hover:bg-gold-pale/60',
        )}
      >
        <span className="bb text-[1.55rem] leading-none text-ink sm:text-[2rem]">{cell.glyph}</span>
        <span
          aria-hidden={hideLatin ? true : undefined}
          className={cn(
            'max-w-full truncate text-[0.58rem] font-bold leading-none text-ink-soft sm:text-[0.65rem]',
            hideLatin && 'opacity-0 select-none',
          )}
        >
          {label ?? cell.latin}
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
          <div className="min-w-[17.5rem] px-2 py-2 sm:px-4 sm:py-3">
            {/* Row 1 of 24: the five independent vowels + final column header */}
            <div className="grid grid-cols-6 divide-x divide-ink/10 border-b-2 border-ink/80 bg-parchment/60">
              {INDEPENDENT_VOWEL_CELLS.map((cell) =>
                renderCell(cell, cell.latin.toUpperCase()),
              )}
              <div className="flex min-w-0 flex-col items-center justify-center gap-1 px-0.5 py-2 text-ink-soft sm:gap-1.5 sm:py-2.5">
                <span className="text-[1.55rem] font-bold leading-none text-ink/50 sm:text-[2rem]" aria-hidden="true">
                  ×
                </span>
                <span
                  aria-hidden={hideLatin ? true : undefined}
                  className={cn(
                    'max-w-full truncate text-[0.58rem] font-bold leading-none text-ink-muted sm:text-[0.65rem]',
                    hideLatin && 'opacity-0 select-none',
                  )}
                >
                  final
                </span>
              </div>
            </div>

            {/* Rows 2–24: the 23 consonants in chart order */}
            {CHART_ROWS.map((row) => (
              <div key={row.key} className="grid grid-cols-6 divide-x divide-ink/10 border-t border-ink/10 first:border-t-0">
                {row.cells.map((cell) => renderCell(cell))}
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
                <p className="mt-1 text-xs font-bold uppercase tracking-wider text-ink-muted">
                  Modern Baybayin · {selected.unicode}
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-start gap-3 text-sm text-ink-soft">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold-deep" aria-hidden="true" />
              <p>
                Six columns and twenty-four rows: the top row holds the five independent vowels{' '}
                <span className="font-bold text-ink">a · e · i · o · u</span>, and each of the 23 consonant rows
                shows all six forms — inherent <span className="font-bold text-ink">a</span>, bar above for{' '}
                <span className="font-bold text-ink">e</span>, ring above for{' '}
                <span className="font-bold text-ink">i</span>, ring below for{' '}
                <span className="font-bold text-ink">o</span>, bar below for{' '}
                <span className="font-bold text-ink">u</span>, and the x-shaped kudlit below for the{' '}
                <span className="font-bold text-ink">final</span> consonant.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Legend */}
      <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {CHART_COLUMNS.map((form) => {
          const info = FORM_META[form]
          return (
            <li key={form} className="flex items-center gap-3 rounded-xl border border-line bg-parchment/50 px-3.5 py-2.5">
              <Bb raw={info.sample} className="shrink-0 text-2xl leading-none text-ink" aria-hidden="true" />
              <span>
                <span className="block text-xs font-bold text-ink">
                  {info.label} · {info.effect}
                </span>
                <span className="mt-0.5 block text-xs leading-snug text-ink-soft">{info.mark}</span>
              </span>
            </li>
          )
        })}
      </ul>

      <p className="mt-3 rounded-xl border border-line bg-parchment/50 px-4 py-3 text-xs leading-relaxed text-ink-soft">
        <span className="font-bold text-ink">Kudlit note:</span> The chart uses the x-shaped kudlit below to kill the
        vowel. It is interchangeable with other vowel-killer forms — pasted legacy krus-kudlit (U+1714) and pamudpod
        (U+1715) are both accepted when reading.
      </p>
    </div>
  )
}
