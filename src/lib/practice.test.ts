import { describe, expect, it } from 'vitest'
import { ALL_CHART_CELLS } from '../data/chart'
import { PRACTICE_WORDS_BY_LANGUAGE } from '../data/bank'
import { isCorrectAnswer, toBaybayin } from './baybayin'
import {
  ALL_SYLLABLES,
  PRACTICE_CHART_CELLS,
  buildPracticeRound,
  buildReadRound,
  buildRecognizeRound,
  buildWriteRound,
  type Rng,
} from './practice'

/** Deterministic pseudo-random generator for repeatable rounds. */
function seeded(seed: number): Rng {
  let state = seed >>> 0
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0
    return state / 0x100000000
  }
}

describe('practice syllables', () => {
  it('covers five vowels and six forms of all 23 consonants', () => {
    expect(ALL_SYLLABLES).toHaveLength(5 + 23 * 6)
    expect(new Set(ALL_SYLLABLES.map((entry) => entry.id)).size).toBe(ALL_SYLLABLES.length)
    expect(new Set(ALL_SYLLABLES.map((entry) => entry.glyph)).size).toBe(ALL_SYLLABLES.length)
    expect(new Set(ALL_SYLLABLES.map((entry) => entry.choiceLabel)).size).toBe(ALL_SYLLABLES.length)
    expect(PRACTICE_CHART_CELLS).toBe(ALL_CHART_CELLS)
  })

  it('has exact, non-interchangeable vowel labels', () => {
    const labels = new Set(ALL_SYLLABLES.map((entry) => entry.choiceLabel))
    expect(labels.has('be')).toBe(true)
    expect(labels.has('bi')).toBe(true)
    expect(labels.has('bo')).toBe(true)
    expect(labels.has('bu')).toBe(true)
    expect(labels.has('ñe')).toBe(true)
    expect(labels.has('ngi')).toBe(true)
  })
})

describe('practice rounds', () => {
  it('builds recognize rounds with four unique options that include the answer', () => {
    const round = buildRecognizeRound(10, seeded(7))
    expect(round).toHaveLength(10)
    for (const question of round) {
      expect(question.kind).toBe('recognize')
      expect(question.options).toHaveLength(4)
      expect(new Set(question.options).size).toBe(4)
      expect(question.options).toContain(question.answer)
      expect(question.glyph.length).toBeGreaterThan(0)
      expect(question.explanation.length).toBeGreaterThan(0)
    }
  })

  it('builds write rounds with four unique glyph options that include the answer', () => {
    const round = buildWriteRound(10, seeded(11))
    expect(round).toHaveLength(10)
    for (const question of round) {
      expect(question.kind).toBe('write')
      expect(question.options).toHaveLength(4)
      expect(new Set(question.options).size).toBe(4)
      expect(question.options).toContain(question.answer)
      expect(question.prompt.length).toBeGreaterThan(0)
    }
  })

  it('builds Tagalog read rounds mixing syllables and real words', () => {
    const round = buildReadRound(10, seeded(3))
    expect(round).toHaveLength(10)
    const words = round.filter((question) => question.id.startsWith('word-'))
    const syllables = round.filter((question) => question.id.startsWith('syl-'))
    expect(words).toHaveLength(5)
    expect(syllables).toHaveLength(5)
    for (const question of round) {
      expect(question.kind).toBe('read')
      expect(question.language).toBe('tagalog')
      expect(question.accepted).toHaveLength(question.answer.length)
      expect(question.accepted.every((set) => set.length === 1)).toBe(true)
      expect(isCorrectAnswer(question.answer, question.answer)).toBe(true)
      if (question.id.startsWith('word-')) {
        expect(PRACTICE_WORDS_BY_LANGUAGE.tagalog).toContain(question.display)
        expect(question.glyph).toBe(toBaybayin(question.display))
        expect(isCorrectAnswer(question.display, question.answer)).toBe(true)
      } else {
        expect(question.display).toBe(question.answer)
      }
    }
  })

  it('builds English read rounds using the English vocabulary', () => {
    const round = buildReadRound(10, seeded(5), 'english')
    expect(round).toHaveLength(10)
    const words = round.filter((question) => question.id.startsWith('word-'))
    expect(words).toHaveLength(5)
    for (const question of round) {
      expect(question.kind).toBe('read')
      expect(question.language).toBe('english')
      if (question.id.startsWith('word-')) {
        expect(PRACTICE_WORDS_BY_LANGUAGE.english).toContain(question.display)
        expect(question.glyph).toBe(toBaybayin(question.display))
        expect(isCorrectAnswer(question.display, question.answer)).toBe(true)
      }
    }
  })

  it('dispatches buildPracticeRound by kind and language', () => {
    const rng = seeded(99)
    expect(buildPracticeRound('recognize', 6, rng).every((q) => q.kind === 'recognize')).toBe(true)
    expect(buildPracticeRound('write', 6, rng).every((q) => q.kind === 'write')).toBe(true)
    const read = buildPracticeRound('read', 6, rng, 'english')
    expect(read).toHaveLength(6)
    expect(read.every((q) => q.kind === 'read')).toBe(true)
    expect(read.every((q) => q.kind === 'read' && q.language === 'english')).toBe(true)
  })
})
