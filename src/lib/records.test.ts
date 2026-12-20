import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { MODES, TIMER_KEYS } from './gameConfig'
import {
  MAX_ATTEMPTS_PER_BUCKET,
  RECORDS_EVENT,
  RECORDS_KEY,
  allAttempts,
  bucketBest,
  clearRecords,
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
  it('contains every mode × timer bucket', () => {
    const book = emptyBook()
    for (const mode of MODES) {
      for (const timer of TIMER_KEYS) {
        expect(Array.isArray(book[mode][timer])).toBe(true)
      }
    }
    expect(Object.keys(book)).toEqual([...MODES])
  })
})

describe('saveAttempt', () => {
  it('stores the first attempt and flags every metric as a new best', () => {
    const flags = saveAttempt(makeAttempt({ id: 'first' }))
    expect(flags).toEqual({ isNewBestAccuracy: true, isNewBestWps: true, isNewBestWords: true })

    const book = loadRecords()
    expect(book.words['30s']).toHaveLength(1)
    expect(book.words['30s'][0].id).toBe('first')
    expect(totalAttempts(book)).toBe(1)
    expect(fakeWindow.store.get(RECORDS_KEY)).toContain('"first"')
  })

  it('emits the records event so other views refresh', () => {
    const listener = vi.fn()
    fakeWindow.addEventListener(RECORDS_EVENT, listener)
    saveAttempt(makeAttempt())
    expect(listener).toHaveBeenCalledTimes(1)
  })

  it('compares only against the same mode × timer bucket', () => {
    saveAttempt(makeAttempt({ id: 'strong', accuracy: 98, wps: 3, solvedWords: 20 }))
    const flags = saveAttempt(makeAttempt({ id: 'weak-other-bucket', mode: 'phrases', accuracy: 40, wps: 0.5, solvedWords: 2 }))
    expect(flags).toEqual({ isNewBestAccuracy: true, isNewBestWps: true, isNewBestWords: true })

    const sameBucket = saveAttempt(makeAttempt({ id: 'weak-same', accuracy: 50, wps: 1, solvedWords: 5 }))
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
    const bucket = loadRecords().words['30s']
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
    expect(book.words.custom[0].durationSec).toBe(95)
    expect(book.paragraphs.noTimer[0].livesLeft).toBe(2)
    expect(book.paragraphs.noTimer[0].durationSec).toBeNull()
  })
})

describe('loading and clearing', () => {
  it('falls back to an empty book for corrupt or malformed storage', () => {
    fakeWindow.store.set(RECORDS_KEY, '{not json')
    expect(totalAttempts(loadRecords())).toBe(0)

    fakeWindow.store.set(
      RECORDS_KEY,
      JSON.stringify({
        words: { '30s': [{ id: 'broken' }, makeAttempt({ id: 'ok' })], bogus: [makeAttempt()] },
        unknownMode: { '30s': [makeAttempt()] },
      }),
    )
    const book = loadRecords()
    expect(book.words['30s'].map((attempt) => attempt.id)).toEqual(['ok'])
    expect(totalAttempts(book)).toBe(1)
  })

  it('clears every bucket', () => {
    saveAttempt(makeAttempt())
    saveAttempt(makeAttempt({ mode: 'sentences', timerKey: '1m' }))
    expect(totalAttempts(loadRecords())).toBe(2)
    clearRecords()
    expect(totalAttempts(loadRecords())).toBe(0)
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

  it('flattens all buckets newest-first with allAttempts', () => {
    const book = emptyBook()
    book.words['30s'].push(makeAttempt({ id: 'old', date: 100 }))
    book.paragraphs.noTimer.push(makeAttempt({ id: 'new', date: 900 }))
    book.phrases['1m'].push(makeAttempt({ id: 'mid', date: 500 }))
    expect(allAttempts(book).map((attempt) => attempt.id)).toEqual(['new', 'mid', 'old'])
    expect(totalAttempts(book)).toBe(3)
  })
})
