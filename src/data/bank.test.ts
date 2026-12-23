import { describe, expect, it } from 'vitest'
import { countWords, hasUnsupportedLetters, isCorrectAnswer, toBaybayin } from '../lib/baybayin'
import { LANGUAGES, MODES } from '../lib/gameConfig'
import {
  BANK_BY_LANGUAGE,
  PRACTICE_WORDS_BY_LANGUAGE,
  RAW_BY_LANGUAGE,
  RAW_ENGLISH_WORDS,
} from './bank'

describe('question bank', () => {
  it('has items for every mode in both Tagalog and English', () => {
    for (const language of LANGUAGES) {
      for (const mode of MODES) {
        expect(BANK_BY_LANGUAGE[language][mode].length, `${language}/${mode}`).toBeGreaterThanOrEqual(
          mode === 'paragraphs' ? 5 : 20,
        )
        expect(RAW_BY_LANGUAGE[language][mode].length).toBeGreaterThanOrEqual(mode === 'paragraphs' ? 5 : 20)
      }
    }
  })

  it('only uses letters the chart can write', () => {
    for (const language of LANGUAGES) {
      for (const mode of MODES) {
        for (const latin of RAW_BY_LANGUAGE[language][mode]) {
          expect(hasUnsupportedLetters(latin), `${language}/${mode}: ${latin}`).toBe(false)
        }
      }
      for (const word of PRACTICE_WORDS_BY_LANGUAGE[language]) {
        expect(hasUnsupportedLetters(word), `${language} practice: ${word}`).toBe(false)
      }
    }
  })

  it('exercises the new consonants in the English bank', () => {
    const joined = RAW_ENGLISH_WORDS.join(' ').toLowerCase()
    for (const letter of ['c', 'f', 'j', 'q', 'v', 'x', 'z', 'y']) {
      expect(joined.includes(letter), letter).toBe(true)
    }
  })

  it('precomputes Baybayin, word counts and strict accepted answers for every item', () => {
    for (const language of LANGUAGES) {
      for (const mode of MODES) {
        const ids = new Set<string>()
        for (const item of BANK_BY_LANGUAGE[language][mode]) {
          expect(ids.has(item.id)).toBe(false)
          ids.add(item.id)
          expect(item.language).toBe(language)
          expect(item.mode).toBe(mode)
          expect(item.baybayin.length).toBeGreaterThan(0)
          expect(item.baybayin).not.toMatch(/[a-z]/i)
          expect(item.baybayin).toBe(toBaybayin(item.latin))
          expect(item.words).toBe(countWords(item.latin))
          expect(item.words).toBeGreaterThan(0)
          expect(item.accepted).toHaveLength(item.normalized.length)
          expect(
            item.accepted.every((set) => set === ' ' || /^[a-zñ]$/.test(set)),
            `${language}/${mode}: ${item.latin}`,
          ).toBe(true)
          expect(isCorrectAnswer(item.normalized, item.latin)).toBe(true)
        }
      }
    }
  })

  it('keeps canonical readings distinguishable from other bank entries in the same language', () => {
    for (const language of LANGUAGES) {
      for (const mode of MODES) {
        for (const a of BANK_BY_LANGUAGE[language][mode]) {
          for (const b of BANK_BY_LANGUAGE[language][mode]) {
            if (a.id === b.id) continue
            expect(isCorrectAnswer(a.normalized, b.latin), `${language}/${mode}: ${a.latin} vs ${b.latin}`).toBe(false)
          }
        }
      }
    }
  })
})
