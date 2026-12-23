import { ALL_CHART_CELLS, CHART_VOWELS, type ChartCell } from '../data/chart'
import { PRACTICE_WORDS_BY_LANGUAGE } from '../data/bank'
import {
  CONSONANT_ORDER,
  SYLLABLE_FORMS,
  VOWEL_FORMS,
  acceptedChars,
  consonantGlyph,
  normalizeAnswer,
  syllableBreakdown,
  syllableReading,
  toBaybayin,
  type ConsonantKey,
} from './baybayin'
import type { Language } from './gameConfig'
import { sample, shuffle } from './utils'

export type PracticeKind = 'recognize' | 'read' | 'write'
export type Rng = () => number

export interface SyllableEntry {
  id: string
  glyph: string
  /** Canonical Latin reading used for grading typed answers. */
  answer: string
  /** Multiple-choice label with the exact syllable reading. */
  choiceLabel: string
  /** Prompt shown when the learner must write the glyph. */
  writePrompt: string
  explanation: string
  family: 'vowel' | 'base' | 'e' | 'i' | 'o' | 'u' | 'final'
}

function syllableExplanation(key: ConsonantKey, form: (typeof SYLLABLE_FORMS)[number]): string {
  const base = syllableReading(key, 'a')
  const reading = syllableReading(key, form)
  if (form === 'a') return `${reading}: the basic consonant glyph already carries the inherent vowel a.`
  if (form === 'e') return `${base} + bar above = ${reading}.`
  if (form === 'i') return `${base} + ring above = ${reading}.`
  if (form === 'o') return `${base} + ring below = ${reading}.`
  if (form === 'u') return `${base} + bar below = ${reading}.`
  return `${base} + x-shaped kudlit below = final ${key}, with the vowel cancelled.`
}

function consonantEntries(): SyllableEntry[] {
  const entries: SyllableEntry[] = []
  for (const key of CONSONANT_ORDER) {
    for (const form of SYLLABLE_FORMS) {
      const reading = syllableReading(key, form)
      entries.push({
        id: `${key}-${form}`,
        glyph: consonantGlyph(key, form),
        answer: reading,
        choiceLabel: reading,
        writePrompt: reading,
        explanation: syllableExplanation(key, form),
        family: form === 'a' ? 'base' : form,
      })
    }
  }
  return entries
}

export const ALL_SYLLABLES: SyllableEntry[] = [
  ...VOWEL_FORMS.map<SyllableEntry>((vowel) => {
    const info = CHART_VOWELS[vowel]
    return {
      id: `vowel-${vowel}`,
      glyph: info.glyph,
      answer: vowel,
      choiceLabel: vowel,
      writePrompt: vowel,
      explanation: info.rule,
      family: 'vowel',
    }
  }),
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
  language: Language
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

export function buildReadRound(count = 10, rng: Rng = Math.random, language: Language = 'tagalog'): ReadQuestion[] {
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
    language,
  }))
  const words = sample(PRACTICE_WORDS_BY_LANGUAGE[language], wordCount, rng).map<ReadQuestion>((word) => {
    const chunks = syllableBreakdown(word)
    return {
      kind: 'read',
      id: `word-${word}`,
      glyph: toBaybayin(word),
      answer: normalizeAnswer(word),
      accepted: acceptedChars(word),
      display: word,
      explanation:
        language === 'english'
          ? `Read it letter by letter through the abugida: ${chunks.join(' · ')}.`
          : `Read it glyph by glyph: ${chunks.join(' · ')}.`,
      language,
    }
  })
  return shuffle([...syllables, ...words], rng)
}

export function buildPracticeRound(
  kind: PracticeKind,
  count = 10,
  rng: Rng = Math.random,
  language: Language = 'tagalog',
): PracticeQuestion[] {
  if (kind === 'recognize') return buildRecognizeRound(count, rng)
  if (kind === 'write') return buildWriteRound(count, rng)
  return buildReadRound(count, rng, language)
}

/** Flat list of chart cells, re-exported for convenience in practice UI. */
export const PRACTICE_CHART_CELLS: ChartCell[] = ALL_CHART_CELLS
