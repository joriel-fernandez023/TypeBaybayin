import { ALL_CHART_CELLS, CHART_CONSONANTS, CHART_VOWELS, type ChartCell } from '../data/chart'
import { PRACTICE_WORDS } from '../data/bank'
import { acceptedChars, normalizeAnswer, syllableBreakdown, toBaybayin } from './baybayin'
import { sample, shuffle } from './utils'

export type PracticeKind = 'recognize' | 'read' | 'write'
export type Rng = () => number

export interface SyllableEntry {
  id: string
  glyph: string
  /** Canonical Latin reading used for grading typed answers. */
  answer: string
  /** Multiple-choice label that shows every accepted reading. */
  choiceLabel: string
  /** Prompt shown when the learner must write the glyph. */
  writePrompt: string
  explanation: string
  family: 'vowel' | 'base' | 'above' | 'below' | 'final'
}

function consonantEntries(): SyllableEntry[] {
  const entries: SyllableEntry[] = []
  for (const c of CHART_CONSONANTS) {
    entries.push({
      id: `base-${c.key}`,
      glyph: c.glyph,
      answer: c.syllable,
      choiceLabel: c.syllable,
      writePrompt: c.syllable,
      explanation: `${c.syllable}: the basic consonant glyph already carries the vowel a.`,
      family: 'base',
    })
    entries.push({
      id: `above-${c.key}`,
      glyph: c.glyph + '\u1712',
      answer: `${c.key}i`,
      choiceLabel: `${c.key}e / ${c.key}i`,
      writePrompt: `${c.key}e / ${c.key}i`,
      explanation: `${c.syllable} + kudlit above = ${c.key}e / ${c.key}i.`,
      family: 'above',
    })
    entries.push({
      id: `below-${c.key}`,
      glyph: c.glyph + '\u1713',
      answer: `${c.key}u`,
      choiceLabel: `${c.key}o / ${c.key}u`,
      writePrompt: `${c.key}o / ${c.key}u`,
      explanation: `${c.syllable} + kudlit below = ${c.key}o / ${c.key}u.`,
      family: 'below',
    })
    entries.push({
      id: `final-${c.key}`,
      glyph: c.glyph + '\u1714',
      answer: c.letter,
      choiceLabel: c.letter,
      writePrompt: c.letter,
      explanation: `${c.syllable} + krus-kudlit = final ${c.letter}, with the vowel cancelled.`,
      family: 'final',
    })
  }
  return entries
}

export const ALL_SYLLABLES: SyllableEntry[] = [
  {
    id: 'vowel-a',
    glyph: CHART_VOWELS.a.glyph,
    answer: 'a',
    choiceLabel: 'a',
    writePrompt: 'a',
    explanation: 'Independent vowel a — used when a syllable begins with a.',
    family: 'vowel',
  },
  {
    id: 'vowel-ei',
    glyph: CHART_VOWELS.ei.glyph,
    answer: 'i',
    choiceLabel: 'e / i',
    writePrompt: 'e / i',
    explanation: 'Independent vowel e / i — used when a syllable begins with e or i.',
    family: 'vowel',
  },
  {
    id: 'vowel-ou',
    glyph: CHART_VOWELS.ou.glyph,
    answer: 'u',
    choiceLabel: 'o / u',
    writePrompt: 'o / u',
    explanation: 'Independent vowel o / u — used when a syllable begins with o or u.',
    family: 'vowel',
  },
  ...consonantEntries(),
]

export interface RecognizeQuestion {
  kind: 'recognize'
  id: string
  glyph: string
  options: string[]
  answer: string
  explanation: string
}

export interface WriteQuestion {
  kind: 'write'
  id: string
  prompt: string
  options: string[]
  answer: string
  explanation: string
}

export interface ReadQuestion {
  kind: 'read'
  id: string
  glyph: string
  answer: string
  accepted: string[]
  /** The canonical reading shown when the learner asks for the answer. */
  display: string
  explanation: string
}

export type PracticeQuestion = RecognizeQuestion | WriteQuestion | ReadQuestion

function distractors<T>(pool: readonly T[], correct: T, key: (item: T) => string, count: number, rng: Rng): T[] {
  const correctKey = key(correct)
  const candidates = pool.filter((item) => key(item) !== correctKey)
  const picked: T[] = []
  let guard = 0
  while (picked.length < count && guard < 100 && candidates.length > 0) {
    guard++
    const choice = candidates[Math.floor(rng() * candidates.length)]
    if (!picked.some((item) => key(item) === key(choice))) picked.push(choice)
  }
  return picked
}

export function buildRecognizeRound(count = 10, rng: Rng = Math.random): RecognizeQuestion[] {
  const picks = sample(ALL_SYLLABLES, count, rng)
  return picks.map((entry) => {
    const wrong = distractors(ALL_SYLLABLES, entry, (item) => item.choiceLabel, 3, rng)
    const options = shuffle([entry, ...wrong], rng).map((item) => item.choiceLabel)
    return {
      kind: 'recognize',
      id: entry.id,
      glyph: entry.glyph,
      options,
      answer: entry.choiceLabel,
      explanation: entry.explanation,
    }
  })
}

export function buildWriteRound(count = 10, rng: Rng = Math.random): WriteQuestion[] {
  const picks = sample(ALL_SYLLABLES, count, rng)
  return picks.map((entry) => {
    const wrong = distractors(ALL_SYLLABLES, entry, (item) => item.glyph, 3, rng)
    const options = shuffle([entry, ...wrong], rng).map((item) => item.glyph)
    return {
      kind: 'write',
      id: entry.id,
      prompt: entry.writePrompt,
      options,
      answer: entry.glyph,
      explanation: entry.explanation,
    }
  })
}

export function buildReadRound(count = 10, rng: Rng = Math.random): ReadQuestion[] {
  const syllableCount = Math.ceil(count / 2)
  const wordCount = count - syllableCount
  const syllables = sample(ALL_SYLLABLES, syllableCount, rng).map<ReadQuestion>((entry) => ({
    kind: 'read',
    id: `syl-${entry.id}`,
    glyph: entry.glyph,
    answer: normalizeAnswer(entry.answer),
    accepted: acceptedChars(entry.answer),
    display: entry.choiceLabel,
    explanation: entry.explanation,
  }))
  const words = sample(PRACTICE_WORDS, wordCount, rng).map<ReadQuestion>((word) => {
    const chunks = syllableBreakdown(word)
    return {
      kind: 'read',
      id: `word-${word}`,
      glyph: toBaybayin(word),
      answer: normalizeAnswer(word),
      accepted: acceptedChars(word),
      display: word,
      explanation: `Read it glyph by glyph: ${chunks.join(' · ')}.`,
    }
  })
  return shuffle([...syllables, ...words], rng)
}

export function buildPracticeRound(kind: PracticeKind, count = 10, rng: Rng = Math.random): PracticeQuestion[] {
  if (kind === 'recognize') return buildRecognizeRound(count, rng)
  if (kind === 'write') return buildWriteRound(count, rng)
  return buildReadRound(count, rng)
}

/** Flat list of chart cells, re-exported for convenience in practice UI. */
export const PRACTICE_CHART_CELLS: ChartCell[] = ALL_CHART_CELLS
