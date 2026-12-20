import { MODES, TIMER_KEYS, type Mode, type TimerKey } from './gameConfig'

export interface Attempt {
  id: string
  date: number
  mode: Mode
  timerKey: TimerKey
  durationSec: number | null
  elapsedSec: number
  /** Clean keystrokes / total keystrokes, as a percentage (0–100). */
  accuracy: number
  /** Solved Tagalog words per second. */
  wps: number
  solvedItems: number
  solvedWords: number
  cleanKeystrokes: number
  totalKeystrokes: number
  errors: number
  livesLeft: number | null
}

export type RecordBook = Record<Mode, Record<TimerKey, Attempt[]>>

export const RECORDS_KEY = 'typebaybayin.records.v1'
export const RECORDS_EVENT = 'typebaybayin:records'
export const MAX_ATTEMPTS_PER_BUCKET = 20

export function emptyBook(): RecordBook {
  const book = {} as RecordBook
  for (const mode of MODES) {
    book[mode] = {} as Record<TimerKey, Attempt[]>
    for (const timer of TIMER_KEYS) {
      book[mode][timer] = []
    }
  }
  return book
}

function isAttempt(value: unknown): value is Attempt {
  if (!value || typeof value !== 'object') return false
  const a = value as Record<string, unknown>
  return (
    typeof a.id === 'string' &&
    typeof a.date === 'number' &&
    typeof a.mode === 'string' &&
    (MODES as readonly string[]).includes(a.mode) &&
    typeof a.timerKey === 'string' &&
    (TIMER_KEYS as readonly string[]).includes(a.timerKey) &&
    typeof a.accuracy === 'number' &&
    typeof a.wps === 'number' &&
    typeof a.solvedWords === 'number' &&
    typeof a.solvedItems === 'number'
  )
}

export function loadRecords(): RecordBook {
  const book = emptyBook()
  if (typeof window === 'undefined') return book
  try {
    const raw = window.localStorage.getItem(RECORDS_KEY)
    if (!raw) return book
    const parsed = JSON.parse(raw) as Partial<Record<Mode, Partial<Record<TimerKey, unknown>>>> | null
    if (!parsed || typeof parsed !== 'object') return book
    for (const mode of MODES) {
      for (const timer of TIMER_KEYS) {
        const list = parsed[mode]?.[timer]
        if (Array.isArray(list)) {
          book[mode][timer] = list.filter(isAttempt).slice(0, MAX_ATTEMPTS_PER_BUCKET)
        }
      }
    }
  } catch {
    // Corrupt or unavailable storage: fall back to an empty book.
  }
  return book
}

function persistBook(book: RecordBook): void {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(RECORDS_KEY, JSON.stringify(book))
  } catch {
    // Storage may be full or blocked; the session still works in memory.
  }
  window.dispatchEvent(new Event(RECORDS_EVENT))
}

export interface BucketBest {
  attempts: number
  bestAccuracy: number | null
  bestWps: number | null
  maxWords: number | null
  maxItems: number | null
  lastPlayed: number | null
}

export function bucketBest(attempts: readonly Attempt[]): BucketBest {
  if (attempts.length === 0) {
    return { attempts: 0, bestAccuracy: null, bestWps: null, maxWords: null, maxItems: null, lastPlayed: null }
  }
  let bestAccuracy = 0
  let bestWps = 0
  let maxWords = 0
  let maxItems = 0
  let lastPlayed = 0
  for (const attempt of attempts) {
    bestAccuracy = Math.max(bestAccuracy, attempt.accuracy)
    bestWps = Math.max(bestWps, attempt.wps)
    maxWords = Math.max(maxWords, attempt.solvedWords)
    maxItems = Math.max(maxItems, attempt.solvedItems)
    lastPlayed = Math.max(lastPlayed, attempt.date)
  }
  return { attempts: attempts.length, bestAccuracy, bestWps, maxWords, maxItems, lastPlayed }
}

export interface AttemptFlags {
  isNewBestAccuracy: boolean
  isNewBestWps: boolean
  isNewBestWords: boolean
}

/**
 * Adds an attempt to its mode × timer bucket, caps the bucket history and
 * persists the book. Returns which personal bests the attempt has beaten.
 */
export function saveAttempt(attempt: Attempt): AttemptFlags {
  const book = loadRecords()
  const bucket = book[attempt.mode][attempt.timerKey]
  const previous = bucketBest(bucket)
  const flags: AttemptFlags = {
    isNewBestAccuracy: previous.attempts === 0 || attempt.accuracy > (previous.bestAccuracy ?? 0),
    isNewBestWps: previous.attempts === 0 || attempt.wps > (previous.bestWps ?? 0),
    isNewBestWords: previous.attempts === 0 || attempt.solvedWords > (previous.maxWords ?? 0),
  }
  bucket.unshift(attempt)
  book[attempt.mode][attempt.timerKey] = bucket.slice(0, MAX_ATTEMPTS_PER_BUCKET)
  persistBook(book)
  return flags
}

export function clearRecords(): void {
  persistBook(emptyBook())
}

export function allAttempts(book: RecordBook): Attempt[] {
  const list: Attempt[] = []
  for (const mode of MODES) {
    for (const timer of TIMER_KEYS) {
      list.push(...book[mode][timer])
    }
  }
  return list.sort((a, b) => b.date - a.date)
}

export function totalAttempts(book: RecordBook): number {
  let total = 0
  for (const mode of MODES) {
    for (const timer of TIMER_KEYS) {
      total += book[mode][timer].length
    }
  }
  return total
}
