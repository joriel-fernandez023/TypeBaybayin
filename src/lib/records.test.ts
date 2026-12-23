import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { LANGUAGES, MODES, TIMER_KEYS } from './gameConfig'
import {
  LEGACY_RECORDS_KEY,
  MAX_ATTEMPTS_PER_BUCKET,
  RECORDS_EVENT,
  RECORDS_KEY,
  allAttempts,
  bucketBest,
  clearRecords,
  countLanguageAttempts,
  emptyBook,
  loadRecords,
  saveAttempt,
  totalAttempts,
  type Attempt,
} from './records'

function createFakeWindow() {
  const store = new Map<string, string>()
  const target = new EventTarget()
  return {
    store,
    localStorage: {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => {
        store.set(key, String(value))
      },
      removeItem: (key: string) => {
        store.delete(key)
      },
      clear: () => store.clear(),
    },
    dispatchEvent: (event: Event) => target.dispatchEvent(event),
    addEventListener: target.addEventListener.bind(target),
    removeEventListener: target.removeEventListener.bind(target),
  }
}

let fakeWindow: ReturnType<typeof createFakeWindow>

beforeEach(() => {
  fakeWindow = createFakeWindow()
  vi.stubGlobal('window', fakeWindow)
})

afterEach(() => {
  vi.unstubAllGlobals()
})

function makeAttempt(overrides: Partial<Attempt> = {}): Attempt {
  return {
    id: `a-${Math.random().toString(36).slice(2, 8)}`,
    date: 1_000,
    language: 'tagalog',
    mode: 'words',
    timerKey: '30s',
    durationSec: 30,
    elapsedSec: 30,
    accuracy: 90,
    wps: 1.5,
    solvedItems: 10,
    solvedWords: 12,
    cleanKeystrokes: 90,
    totalKeystrokes: 100,
    errors: 10,
    livesLeft: null,
    ...overrides,
  }
}

describe('record book shape', () => {
  it('keeps separate Tagalog and English books with every mode × timer bucket', () => {
    const book = emptyBook()
    expect(Object.keys(book)).toEqual([...LANGUAGES])
    for (const language of LANGUAGES) {
      for (const mode of MODES) {
        for (const timer of TIMER_KEYS) {
          expect(Array.isArray(book[language][mode][timer])).toBe(true)
        }
      }
    }
  })
})

describe('saveAttempt', () => {
  it('stores the first attempt and flags every metric as a new best', () => {
    const flags = saveAttempt(makeAttempt({ id: 'first' }))
    expect(flags).toEqual({ isNewBestAccuracy: true, isNewBestWps: true, isNewBestWords: true })

    const book = loadRecords()
    expect(book.tagalog.words['30s']).toHaveLength(1)
    expect(book.tagalog.words['30s'][0].id).toBe('first')
    expect(book.tagalog.words['30s'][0].language).toBe('tagalog')
    expect(book.english.words['30s']).toHaveLength(0)
    expect(totalAttempts(book)).toBe(1)
    expect(fakeWindow.store.get(RECORDS_KEY)).toContain('"first"')
  })

  it('separates English attempts from Tagalog attempts and keeps bests per language', () => {
    saveAttempt(makeAttempt({ id: 'tl-strong', accuracy: 100, wps: 4, solvedWords: 40 }))
    const flags = saveAttempt(
      makeAttempt({ id: 'en-first', language: 'english', accuracy: 70, wps: 1, solvedWords: 5 }),
    )
    expect(flags).toEqual({ isNewBestAccuracy: true, isNewBestWps: true, isNewBestWords: true })

    const book = loadRecords()
    expect(book.tagalog.words['30s'].map((attempt) => attempt.id)).toEqual(['tl-strong'])
    expect(book.english.words['30s'].map((attempt) => attempt.id)).toEqual(['en-first'])
    expect(book.english.words['30s'][0].language).toBe('english')
    expect(countLanguageAttempts(book.tagalog)).toBe(1)
    expect(countLanguageAttempts(book.english)).toBe(1)
    expect(totalAttempts(book)).toBe(2)
  })

  it('emits the records event so other views refresh', () => {
    const listener = vi.fn()
    fakeWindow.addEventListener(RECORDS_EVENT, listener)
    saveAttempt(makeAttempt())
    expect(listener).toHaveBeenCalledTimes(1)
  })

  it('compares only against the same language × mode × timer bucket', () => {
    saveAttempt(makeAttempt({ id: 'strong', accuracy: 98, wps: 3, solvedWords: 20 }))
    const flags = saveAttempt(
      makeAttempt({ id: 'weak-other-bucket', mode: 'phrases', accuracy: 40, wps: 0.5, solvedWords: 2 }),
    )
    expect(flags).toEqual({ isNewBestAccuracy: true, isNewBestWps: true, isNewBestWords: true })

    const sameBucket = saveAttempt(
      makeAttempt({ id: 'weak-same', accuracy: 50, wps: 1, solvedWords: 5 }),
    )
    expect(sameBucket).toEqual({ isNewBestAccuracy: false, isNewBestWps: false, isNewBestWords: false })
  })

  it('flags only the metrics that improved', () => {
    saveAttempt(makeAttempt({ id: 'base', accuracy: 80, wps: 2, solvedWords: 10 }))
    const flags = saveAttempt(makeAttempt({ id: 'faster', accuracy: 75, wps: 2.5, solvedWords: 12 }))
    expect(flags).toEqual({ isNewBestAccuracy: false, isNewBestWps: true, isNewBestWords: true })
  })

  it('keeps attempts newest-first and caps each bucket at 20', () => {
    for (let i = 0; i < MAX_ATTEMPTS_PER_BUCKET + 5; i++) {
      saveAttempt(makeAttempt({ id: `run-${i}`, date: 1_000 + i }))
    }
    const bucket = loadRecords().tagalog.words['30s']
    expect(bucket).toHaveLength(MAX_ATTEMPTS_PER_BUCKET)
    expect(bucket[0].id).toBe(`run-${MAX_ATTEMPTS_PER_BUCKET + 4}`)
    expect(bucket[bucket.length - 1].id).toBe('run-5')
  })

  it('stores No Timer attempts with remaining lives and a custom duration', () => {
    saveAttempt(
      makeAttempt({
        id: 'custom-run',
        timerKey: 'custom',
        durationSec: 95,
        accuracy: 100,
        livesLeft: null,
      }),
    )
    saveAttempt(
      makeAttempt({
        id: 'lives-run',
        mode: 'paragraphs',
        timerKey: 'noTimer',
        durationSec: null,
        elapsedSec: 64.2,
        livesLeft: 2,
        solvedWords: 40,
      }),
    )
    const book = loadRecords()
    expect(book.tagalog.words.custom[0].durationSec).toBe(95)
    expect(book.tagalog.paragraphs.noTimer[0].livesLeft).toBe(2)
    expect(book.tagalog.paragraphs.noTimer[0].durationSec).toBeNull()
  })
})

describe('loading, migration and clearing', () => {
  it('falls back to an empty book for corrupt or malformed storage', () => {
    fakeWindow.store.set(RECORDS_KEY, '{not json')
    expect(totalAttempts(loadRecords())).toBe(0)

    fakeWindow.store.set(
      RECORDS_KEY,
      JSON.stringify({
        tagalog: {
          words: { '30s': [{ id: 'broken' }, makeAttempt({ id: 'ok' })], bogus: [makeAttempt()] },
          unknownMode: { '30s': [makeAttempt()] },
        },
        english: {
          words: { '30s': [{ ...makeAttempt({ id: 'en-ok' }), language: undefined }] },
        },
      }),
    )
    const book = loadRecords()
    expect(book.tagalog.words['30s'].map((attempt) => attempt.id)).toEqual(['ok'])
    expect(book.english.words['30s'].map((attempt) => attempt.id)).toEqual(['en-ok'])
    expect(book.english.words['30s'][0].language).toBe('english')
    expect(totalAttempts(book)).toBe(2)
  })

  it('migrates version 1 records into the Tagalog book and removes the legacy key', () => {
    const legacyAttempt = makeAttempt({ id: 'old-run', date: 500 })
    delete (legacyAttempt as Partial<Attempt>).language
    fakeWindow.store.set(
      LEGACY_RECORDS_KEY,
      JSON.stringify({
        words: { '30s': [legacyAttempt] },
        paragraphs: { noTimer: [makeAttempt({ id: 'old-lives', mode: 'paragraphs', timerKey: 'noTimer', livesLeft: 2 })] },
      }),
    )

    const book = loadRecords()
    expect(book.tagalog.words['30s'].map((attempt) => attempt.id)).toEqual(['old-run'])
    expect(book.tagalog.words['30s'][0].language).toBe('tagalog')
    expect(book.tagalog.paragraphs.noTimer[0].id).toBe('old-lives')
    expect(book.english.words['30s']).toHaveLength(0)
    expect(totalAttempts(book)).toBe(2)
    expect(fakeWindow.store.has(LEGACY_RECORDS_KEY)).toBe(false)
    expect(fakeWindow.store.get(RECORDS_KEY)).toContain('"old-run"')
  })

  it('prefers version 2 storage when both keys exist', () => {
    const v2Book = emptyBook()
    v2Book.english.words['30s'].push(makeAttempt({ id: 'v2-run', language: 'english' }))
    fakeWindow.store.set(RECORDS_KEY, JSON.stringify(v2Book))
    fakeWindow.store.set(
      LEGACY_RECORDS_KEY,
      JSON.stringify({ words: { '30s': [makeAttempt({ id: 'legacy-only' })] } }),
    )
    const book = loadRecords()
    expect(book.tagalog.words['30s']).toHaveLength(0)
    expect(book.english.words['30s'].map((attempt) => attempt.id)).toEqual(['v2-run'])
  })

  it('clears every bucket in both languages and removes legacy storage', () => {
    saveAttempt(makeAttempt())
    saveAttempt(makeAttempt({ language: 'english' }))
    saveAttempt(makeAttempt({ mode: 'sentences', timerKey: '1m' }))
    fakeWindow.store.set(LEGACY_RECORDS_KEY, '{}')
    expect(totalAttempts(loadRecords())).toBe(3)
    clearRecords()
    expect(totalAttempts(loadRecords())).toBe(0)
    expect(fakeWindow.store.has(LEGACY_RECORDS_KEY)).toBe(false)
  })
})

describe('aggregates', () => {
  it('computes bucket bests', () => {
    expect(bucketBest([])).toEqual({
      attempts: 0,
      bestAccuracy: null,
      bestWps: null,
      maxWords: null,
      maxItems: null,
      lastPlayed: null,
    })
    const best = bucketBest([
      makeAttempt({ id: 'a', accuracy: 70, wps: 3, solvedWords: 8, solvedItems: 6, date: 500 }),
      makeAttempt({ id: 'b', accuracy: 95, wps: 1, solvedWords: 12, solvedItems: 9, date: 800 }),
      makeAttempt({ id: 'c', accuracy: 80, wps: 2, solvedWords: 4, solvedItems: 11, date: 300 }),
    ])
    expect(best).toEqual({
      attempts: 3,
      bestAccuracy: 95,
      bestWps: 3,
      maxWords: 12,
      maxItems: 11,
      lastPlayed: 800,
    })
  })

  it('flattens one language book newest-first with allAttempts', () => {
    const book = emptyBook()
    book.tagalog.words['30s'].push(makeAttempt({ id: 'old', date: 100 }))
    book.tagalog.paragraphs.noTimer.push(
      makeAttempt({ id: 'new', mode: 'paragraphs', timerKey: 'noTimer', date: 900 }),
    )
    book.tagalog.phrases['1m'].push(makeAttempt({ id: 'mid', mode: 'phrases', timerKey: '1m', date: 500 }))
    book.english.words['30s'].push(makeAttempt({ id: 'other-language', language: 'english', date: 999 }))
    expect(allAttempts(book.tagalog).map((attempt) => attempt.id)).toEqual(['new', 'mid', 'old'])
    expect(allAttempts(book.english).map((attempt) => attempt.id)).toEqual(['other-language'])
    expect(totalAttempts(book)).toBe(4)
  })
})
