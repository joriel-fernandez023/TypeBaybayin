import {
  CONSONANT_ORDER,
  INDEPENDENT_VOWEL_GLYPHS,
  SYLLABLE_FORMS,
  VOWEL_FORMS,
  codePointLabel,
  consonantCodePoint,
  consonantGlyph,
  syllableReading,
  vowelCodePoint,
  type ConsonantKey,
  type SyllableForm,
  type VowelForm,
} from '../lib/baybayin'

export interface ChartConsonant {
  /** The consonant sound as used by the encoder. */
  key: ConsonantKey
  /** Syllable with the inherent vowel: ba, ca, ... */
  syllable: string
  /** Letter used for the standalone final form: b, c, ... */
  letter: string
  /** Basic glyph (ba, ca, ...). */
  glyph: string
  /** Code point label of the basic glyph. */
  unicode: string
}

/**
 * The 23 consonants in the exact left-to-right order of the Modern Baybayin
 * chart: Ba, Ca, Da, Fa, Ga, Ha, Ja, Ka, La, Ma, Na, Ña, Nga, Pa, Qa, Ra, Sa,
 * Ta, Va, Wa, Xa, Ya, Za.
 */
export const CHART_CONSONANTS: ChartConsonant[] = CONSONANT_ORDER.map((key) => ({
  key,
  syllable: syllableReading(key, 'a'),
  letter: key,
  glyph: consonantGlyph(key, 'a'),
  unicode: codePointLabel(consonantCodePoint(key, 'a')),
}))

export interface ChartVowel {
  key: VowelForm
  latin: VowelForm
  glyph: string
  unicode: string
  name: string
  rule: string
}

/** The five independent vowel glyphs shown across the top of the chart. */
export const CHART_VOWELS: Record<VowelForm, ChartVowel> = Object.fromEntries(
  VOWEL_FORMS.map((vowel) => [
    vowel,
    {
      key: vowel,
      latin: vowel,
      glyph: INDEPENDENT_VOWEL_GLYPHS[vowel],
      unicode: codePointLabel(vowelCodePoint(vowel)),
      name: `Independent ${vowel}`,
      rule: `Independent vowel ${vowel} — used when a syllable begins with ${vowel}.`,
    },
  ]),
) as Record<VowelForm, ChartVowel>

export interface FormInfo {
  key: SyllableForm
  label: string
  effect: string
  /** Human description of the mark that changes a consonant to this form. */
  mark: string
  /** Sample glyph based on "ba". */
  sample: string
}

/** The six forms every consonant has in the Modern Baybayin chart. */
export const FORM_META: Record<SyllableForm, FormInfo> = {
  a: {
    key: 'a',
    label: 'Inherent a',
    effect: 'Vowel a',
    mark: 'No mark — the basic glyph already carries a.',
    sample: consonantGlyph('b', 'a'),
  },
  e: {
    key: 'e',
    label: 'Bar above',
    effect: 'Vowel e',
    mark: 'A horizontal bar above the glyph changes the vowel to e.',
    sample: consonantGlyph('b', 'e'),
  },
  i: {
    key: 'i',
    label: 'Ring above',
    effect: 'Vowel i',
    mark: 'A small ring above the glyph changes the vowel to i.',
    sample: consonantGlyph('b', 'i'),
  },
  o: {
    key: 'o',
    label: 'Ring below',
    effect: 'Vowel o',
    mark: 'A small ring below the glyph changes the vowel to o.',
    sample: consonantGlyph('b', 'o'),
  },
  u: {
    key: 'u',
    label: 'Bar below',
    effect: 'Vowel u',
    mark: 'A horizontal bar below the glyph changes the vowel to u.',
    sample: consonantGlyph('b', 'u'),
  },
  final: {
    key: 'final',
    label: 'X kudlit below',
    effect: 'Final consonant — vowel cancelled',
    mark: 'An x-shaped kudlit below the glyph cancels the vowel.',
    sample: consonantGlyph('b', 'final'),
  },
}

export type ChartForm = SyllableForm | 'vowel'

export interface ChartCell {
  id: string
  glyph: string
  /** Short syllable label shown under the glyph, e.g. "ba", "be", "b". */
  latin: string
  /** Plain reading used for screen readers and answers. */
  reading: string
  form: ChartForm
  /** Rule explaining how the glyph is built. */
  rule: string
  /** Private Use Area code point label of the precomposed glyph. */
  unicode: string
}

export const INDEPENDENT_VOWEL_CELLS: ChartCell[] = VOWEL_FORMS.map((vowel) => {
  const info = CHART_VOWELS[vowel]
  return {
    id: `vowel-${vowel}`,
    glyph: info.glyph,
    latin: vowel,
    reading: vowel,
    form: 'vowel',
    rule: info.rule,
    unicode: info.unicode,
  }
})

function consonantCells(key: ConsonantKey): ChartCell[] {
  const base = syllableReading(key, 'a')
  return SYLLABLE_FORMS.map((form) => {
    const reading = syllableReading(key, form)
    let rule: string
    if (form === 'a') rule = `${reading}: the basic consonant glyph already carries the inherent vowel a.`
    else if (form === 'e') rule = `${base} + bar above = ${reading}.`
    else if (form === 'i') rule = `${base} + ring above = ${reading}.`
    else if (form === 'o') rule = `${base} + ring below = ${reading}.`
    else if (form === 'u') rule = `${base} + bar below = ${reading}.`
    else rule = `${base} + x-shaped kudlit below = final ${key}, with the vowel cancelled.`
    return {
      id: `${key}-${form}`,
      glyph: consonantGlyph(key, form),
      latin: reading,
      reading,
      form,
      rule,
      unicode: codePointLabel(consonantCodePoint(key, form)),
    }
  })
}

export interface ChartRow {
  key: ConsonantKey
  caption: string
  cells: ChartCell[]
}

/** The 23 consonant rows, each with A · E · I · O · U · final cells. */
export const CHART_ROWS: ChartRow[] = CHART_CONSONANTS.map((consonant) => ({
  key: consonant.key,
  caption: `${consonant.syllable} row`,
  cells: consonantCells(consonant.key),
}))

/** All 143 syllable glyphs: 5 independent vowels + 23 consonants × 6 forms. */
export const ALL_CHART_CELLS: ChartCell[] = [...INDEPENDENT_VOWEL_CELLS, ...CHART_ROWS.flatMap((row) => row.cells)]

/** Test that locks the chart to its 6 columns × 24 rows (header + 23 consonant rows). */
export const CHART_COLUMNS = ['a', 'e', 'i', 'o', 'u', 'final'] as const
