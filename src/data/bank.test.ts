import { describe, expect, it } from 'vitest'
import { countWords, hasUnsupportedLetters, isCorrectAnswer, toBaybayin } from '../lib/baybayin'
import { MODES } from '../lib/gameConfig'
import { BANK, PRACTICE_WORDS, RAW_PARAGRAPHS, RAW_PHRASES, RAW_SENTENCES, RAW_WORDS } from './bank'

const RAW_BY_MODE = { words: RAW_WORDS, phrases: RAW_PHRASES, sentences: RAW_SENTENCES, paragraphs: RAW_PARAGRAPHS }

describe('question bank', () => {
  it('has items for every mode', () => {
    for (const mode of MODES) {
      expect(BANK[mode].length, mode).toBeGreaterThanOrEqual(mode === 'paragraphs' ? 5 : 20)
    }
    expect(RAW_PARAGRAPHS.length).toBeGreaterThanOrEqual(5)
  })

  it('only uses letters the chart can write', () => {
    for (const mode of MODES) {
      for (const latin of RAW_BY_MODE[mode]) {
        expect(hasUnsupportedLetters(latin), `${mode}: ${latin}`).toBe(false)
      }
    }
    for (const word of PRACTICE_WORDS) {
      expect(hasUnsupportedLetters(word), `practice: ${word}`).toBe(false)
    }
  })

  it('precomputes Baybayin, word counts and accepted answers for every item', () => {
    for (const mode of MODES) {
      const ids = new Set<string>()
      for (const item of BANK[mode]) {
        expect(ids.has(item.id)).toBe(false)
        ids.add(item.id)
        expect(item.mode).toBe(mode)
        expect(item.baybayin.length).toBeGreaterThan(0)
        expect(item.baybayin).not.toMatch(/[a-z]/i)
        expect(item.baybayin).toBe(toBaybayin(item.latin))
        expect(item.words).toBe(countWords(item.latin))
        expect(item.words).toBeGreaterThan(0)
        expect(item.accepted).toHaveLength(item.normalized.length)
        expect(item.accepted.every((set) => /^[a-z ]+$/.test(set) && set.length > 0)).toBe(true)
        expect(isCorrectAnswer(item.normalized, item.latin)).toBe(true)
      }
    }
  })

  it('keeps canonical readings distinguishable from other bank entries', () => {
    for (const mode of MODES) {
      for (const a of BANK[mode]) {
        for (const b of BANK[mode]) {
          if (a.id === b.id) continue
          expect(isCorrectAnswer(a.normalized, b.latin), `${a.latin} vs ${b.latin}`).toBe(false)
        }
      }
    }
  })
})
