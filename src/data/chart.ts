import { BB } from '../lib/baybayin'

export interface ChartConsonant {
  /** The consonant sound as used by the encoder. */
  key: string
  /** Syllable with the inherent vowel: ba, ka, ... */
  syllable: string
  /** Letter used under the standalone forms in the chart: b, k, ... */
  letter: string
  /** Basic glyph (ka, ba, ...). */
  glyph: string
  /** Unicode code point label. */
  unicode: string
}

/**
 * Consonants in the same left-to-right order as the modern chart:
 * a · ba · ka · da · ga · ha · la · ma · na · nga · pa · ra · sa · ta · wa · ya.
 * The dedicated RA glyph (U+170D) keeps D and R distinct.
 */
export const CHART_CONSONANTS: ChartConsonant[] = [
  { key: 'b', syllable: 'ba', letter: 'b', glyph: BB.BA, unicode: 'U+170A' },
  { key: 'k', syllable: 'ka', letter: 'k', glyph: BB.KA, unicode: 'U+1703' },
  { key: 'd', syllable: 'da', letter: 'd', glyph: BB.DA, unicode: 'U+1707' },
  { key: 'g', syllable: 'ga', letter: 'g', glyph: BB.GA, unicode: 'U+1704' },
  { key: 'h', syllable: 'ha', letter: 'h', glyph: BB.HA, unicode: 'U+1711' },
  { key: 'l', syllable: 'la', letter: 'l', glyph: BB.LA, unicode: 'U+170E' },
  { key: 'm', syllable: 'ma', letter: 'm', glyph: BB.MA, unicode: 'U+170B' },
  { key: 'n', syllable: 'na', letter: 'n', glyph: BB.NA, unicode: 'U+1708' },
  { key: 'ng', syllable: 'nga', letter: 'ng', glyph: BB.NGA, unicode: 'U+1705' },
  { key: 'p', syllable: 'pa', letter: 'p', glyph: BB.PA, unicode: 'U+1709' },
  { key: 'r', syllable: 'ra', letter: 'r', glyph: BB.RA, unicode: 'U+170D' },
  { key: 's', syllable: 'sa', letter: 's', glyph: BB.SA, unicode: 'U+1710' },
  { key: 't', syllable: 'ta', letter: 't', glyph: BB.TA, unicode: 'U+1706' },
  { key: 'w', syllable: 'wa', letter: 'w', glyph: BB.WA, unicode: 'U+170F' },
  { key: 'y', syllable: 'ya', letter: 'y', glyph: BB.YA, unicode: 'U+170C' },
]

export const CHART_VOWELS = {
  a: { latin: 'a', glyph: BB.A, unicode: 'U+1700', name: 'Independent a' },
  ei: { latin: 'e / i', glyph: BB.I, unicode: 'U+1701', name: 'Independent e / i' },
  ou: { latin: 'o / u', glyph: BB.U, unicode: 'U+1702', name: 'Independent o / u' },
} as const

export const MARK_INFO = {
  kudlitAbove: { glyph: BB.VOWEL_I, unicode: 'U+1712', name: 'Kudlit above', effect: 'Vowel e / i' },
  kudlitBelow: { glyph: BB.VOWEL_U, unicode: 'U+1713', name: 'Kudlit below', effect: 'Vowel o / u' },
  krus: { glyph: BB.VIRAMA, unicode: 'U+1714', name: 'Krus-kudlit (virama)', effect: 'Cancels the vowel' },
  pamudpod: { glyph: BB.PAMUDPOD, unicode: 'U+1715', name: 'Pamudpod', effect: 'Cancels the vowel (modern)' },
} as const

export type ChartRowKey = 'base' | 'above' | 'below' | 'final'

export interface ChartCell {
  id: string
  glyph: string
  latin: string
  /** Plain reading used for screen readers and answers. */
  reading: string
  row: ChartRowKey
  rule: string
  unicode: string
}

function consonantCells(row: Exclude<ChartRowKey, 'base'> | 'base'): ChartCell[] {
  if (row === 'base') {
    return CHART_CONSONANTS.map((c) => ({
      id: `base-${c.key}`,
      glyph: c.glyph,
      latin: c.syllable,
      reading: c.syllable,
      row,
      rule: `${c.syllable}: consonant glyph with its built-in vowel a`,
      unicode: c.unicode,
    }))
  }
  if (row === 'above') {
    return CHART_CONSONANTS.map((c) => ({
      id: `above-${c.key}`,
      glyph: c.glyph + BB.VOWEL_I,
      latin: `${c.key}e / ${c.key}i`,
      reading: `${c.key}i`,
      row,
      rule: `${c.syllable} + kudlit above = ${c.key}e / ${c.key}i`,
      unicode: `${c.unicode} + U+1712`,
    }))
  }
  if (row === 'below') {
    return CHART_CONSONANTS.map((c) => ({
      id: `below-${c.key}`,
      glyph: c.glyph + BB.VOWEL_U,
      latin: `${c.key}o / ${c.key}u`,
      reading: `${c.key}u`,
      row,
      rule: `${c.syllable} + kudlit below = ${c.key}o / ${c.key}u`,
      unicode: `${c.unicode} + U+1713`,
    }))
  }
  return CHART_CONSONANTS.map((c) => ({
    id: `final-${c.key}`,
    glyph: c.glyph + BB.VIRAMA,
    latin: c.letter,
    reading: c.letter,
    row,
    rule: `${c.syllable} + krus-kudlit = final ${c.letter} (vowel cancelled)`,
    unicode: `${c.unicode} + U+1714`,
  }))
}

interface ChartRow {
  key: ChartRowKey
  caption: string
  hint: string
  /** Cell in the first column (the "a" column), if any. */
  lead: ChartCell | null
  consonants: ChartCell[]
}

export const CHART_ROWS: ChartRow[] = [
  {
    key: 'base',
    caption: 'Basic form · vowel a',
    hint: 'Every glyph already carries the vowel a.',
    lead: {
      id: 'vowel-a',
      glyph: BB.A,
      latin: 'a',
      reading: 'a',
      row: 'base',
      rule: 'Independent vowel a — used when a syllable begins with a',
      unicode: 'U+1700',
    },
    consonants: consonantCells('base'),
  },
  {
    key: 'above',
    caption: 'Kudlit above · vowel e / i',
    hint: 'A small mark above the glyph changes the vowel to e or i.',
    lead: {
      id: 'vowel-ei',
      glyph: BB.I,
      latin: 'e / i',
      reading: 'i',
      row: 'above',
      rule: 'Independent vowel e / i — used when a syllable begins with e or i',
      unicode: 'U+1701',
    },
    consonants: consonantCells('above'),
  },
  {
    key: 'below',
    caption: 'Kudlit below · vowel o / u',
    hint: 'A small mark below the glyph changes the vowel to o or u.',
    lead: {
      id: 'vowel-ou',
      glyph: BB.U,
      latin: 'o / u',
      reading: 'u',
      row: 'below',
      rule: 'Independent vowel o / u — used when a syllable begins with o or u',
      unicode: 'U+1702',
    },
    consonants: consonantCells('below'),
  },
  {
    key: 'final',
    caption: 'Krus-kudlit · vowel cancelled',
    hint: 'The krus-kudlit below the glyph stops the vowel, leaving a final consonant.',
    lead: null,
    consonants: consonantCells('final'),
  },
]

export const ALL_CHART_CELLS: ChartCell[] = CHART_ROWS.flatMap((row) => [
  ...(row.lead ? [row.lead] : []),
  ...row.consonants,
])
