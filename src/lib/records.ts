import { LANGUAGES, MODES, TIMER_KEYS, type Language, type Mode, type TimerKey } from './gameConfig'

export interface Attempt {
  id: string
  date: number
  language: Language
  mode: Mode
  timerKey: TimerKey
  durationSec: number | null
  elapsedSec: number
  /** Clean keystrokes / total keystrokes, as a percentage (0–100). */
  accuracy: number
  /** Solved words per second. */
  wps: number
  solvedItems: number
  solvedWords: number
  cleanKeystrokes: number
  totalKeystrokes: number
  errors: number
  livesLeft: number | null
}

/** One vocabulary language's records, grouped by mode and time limit. */
export type LanguageBook = Record<Mode, Record<TimerKey, Attempt[]>>

/** Both language books; Tagalog and English records never mix. */
export type RecordBook = Record<Language, LanguageBook>

export const RECORDS_KEY = 'typebaybayin.records.v2'
export const LEGACY_RECORDS_KEY = 'typebaybayin.records.v1'
export const RECORDS_EVENT = 'typebaybayin:records'
export const MAX_ATTEMPTS_PER_BUCKET = 20

export function emptyLanguageBook(): LanguageBook {
  const book = {} as LanguageBook
  for (const mode of MODES) {
    book[mode] = {} as Record<TimerKey, Attempt[]>
    for (const timer of TIMER_KEYS) {
      book[mode][timer] = []
    }
  }
  return book
}

export function emptyBook(): RecordBook {
  return {
    tagalog: emptyLanguageBook(),
    english: emptyLanguageBook(),
  }
}

function parseAttempt(value: unknown, fallbackLanguage: Language): Attempt | null {
  if (!value || typeof value !== 'object') return null
  const a = value as Record<string, unknown>
  const valid =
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
  if (!valid) return null
  const language =
    typeof a.language === 'string' && (LANGUAGES as readonly string[]).includes(a.language)
      ? (a.language as Language)
      : fallbackLanguage
  return { ...(a as unknown as Attempt), language }
}

function writeBook(book: RecordBook): boolean {
  if (typeof window === 'undefined') return false
  try {
    window.localStorage.setItem(RECORDS_KEY, JSON.stringify(book))
    return true
  } catch {
    // Storage may be full or blocked; the session still works in memory.
    return false
  }
}

function loadLegacyBook(book: RecordBook): boolean {
  if (typeof window === 'undefined') return false
  try {
    const raw = window.localStorage.getItem(LEGACY_RECORDS_KEY)
    if (!raw) return false
    const parsed = JSON.parse(raw) as Partial<Record<Mode, Partial<Record<TimerKey, unknown>>>> | null
    if (!parsed || typeof parsed !== 'object') return false
    let found = false
    for (const mode of MODES) {
      for (const timer of TIMER_KEYS) {
        const list = parsed[mode]?.[timer]
        if (!Array.isArray(list)) continue
        const attempts = list
          .map((value) => parseAttempt(value, 'tagalog'))
          .filter((attempt): attempt is Attempt => attempt !== null)
          .map((attempt) => ({ ...attempt, language: 'tagalog' as const }))
          .slice(0, MAX_ATTEMPTS_PER_BUCKET)
        if (attempts.length > 0) {
          book.tagalog[mode][timer] = attempts
          found = true
        }
      }
    }
    return found
  } catch {
    // Corrupt or unavailable storage: nothing to migrate.
    return false
  }
}

export function loadRecords(): RecordBook {
  const book = emptyBook()
  if (typeof window === 'undefined') return book
  try {
    const raw = window.localStorage.getItem(RECORDS_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<
        Record<Language, Partial<Record<Mode, Partial<Record<TimerKey, unknown>>>>>
      > | null
      if (!parsed || typeof parsed !== 'object') return book
      for (const language of LANGUAGES) {
        const languageBook = parsed[language]
        if (!languageBook || typeof languageBook !== 'object') continue
        for (const mode of MODES) {
          for (const timer of TIMER_KEYS) {
            const list = languageBook[mode]?.[timer]
            if (!Array.isArray(list)) continue
            book[language][mode][timer] = list
              .map((value) => parseAttempt(value, language))
              .filter((attempt): attempt is Attempt => attempt !== null)
              .slice(0, MAX_ATTEMPTS_PER_BUCKET)
          }
        }
      }
      return book
    }
  } catch {
    // Corrupt or unavailable storage: fall back to an empty book.
    return book
  }

  // One-time migration: version 1 stored a single flat book, which becomes Tagalog.
  if (loadLegacyBook(book)) {
    if (writeBook(book)) {
      try {
        window.localStorage.removeItem(LEGACY_RECORDS_KEY)
      } catch {
        // The legacy key can stay if it cannot be removed; it is no longer read once v2 exists.
      }
    }
  }
  return book
}

function persistBook(book: RecordBook): void {
  writeBook(book)
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(RECORDS_EVENT))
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
 * Adds an attempt to its language → mode → timer bucket, caps the bucket
 * history and persists both books. Returns which personal bests the attempt
 * has beaten within its own language.
 */
export function saveAttempt(attempt: Attempt): AttemptFlags {
  const book = loadRecords()
  const languageBook = book[attempt.language]
  const bucket = languageBook[attempt.mode][attempt.timerKey]
  const previous = bucketBest(bucket)
  const flags: AttemptFlags = {
    isNewBestAccuracy: previous.attempts === 0 || attempt.accuracy > (previous.bestAccuracy ?? 0),
    isNewBestWps: previous.attempts === 0 || attempt.wps > (previous.bestWps ?? 0),
    isNewBestWords: previous.attempts === 0 || attempt.solvedWords > (previous.maxWords ?? 0),
  }
  bucket.unshift(attempt)
  languageBook[attempt.mode][attempt.timerKey] = bucket.slice(0, MAX_ATTEMPTS_PER_BUCKET)
  persistBook(book)
  return flags
}

export function clearRecords(): void {
  persistBook(emptyBook())
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(LEGACY_RECORDS_KEY)
    } catch {
      // Nothing else to do if legacy storage cannot be removed.
    }
  }
}

/** Flattens one language's buckets newest-first. */
export function allAttempts(book: LanguageBook): Attempt[] {
  const list: Attempt[] = []
  for (const mode of MODES) {
    for (const timer of TIMER_KEYS) {
      list.push(...book[mode][timer])
    }
  }
  return list.sort((a, b) => b.date - a.date)
}

/** Number of saved attempts in one language book. */
export function countLanguageAttempts(book: LanguageBook): number {
  let total = 0
  for (const mode of MODES) {
    for (const timer of TIMER_KEYS) {
      total += book[mode][timer].length
    }
  }
  return total
}

/** Number of saved attempts across both languages. */
export function totalAttempts(book: RecordBook): number {
  return LANGUAGES.reduce((sum, language) => sum + countLanguageAttempts(book[language]), 0)
}
