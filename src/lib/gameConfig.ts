export const MODES = ['words', 'phrases', 'sentences', 'paragraphs'] as const
export type Mode = (typeof MODES)[number]

export const TIMER_KEYS = ['30s', '1m', '2m30s', 'custom', 'noTimer'] as const
export type TimerKey = (typeof TIMER_KEYS)[number]

export const CUSTOM_MIN_SEC = 10
export const CUSTOM_MAX_SEC = 1800
export const CUSTOM_DEFAULT_SEC = 90
export const NO_TIMER_LIVES = 5

export interface ModeMeta {
  key: Mode
  label: string
  shortLabel: string
  unit: string
  blurb: string
  /** Sample shown on the mode picker card. */
  sampleLatin: string
  /** Single syllable used as the mode's sample glyph on the picker card. */
  sampleGlyph: string
}

export const MODE_META: Record<Mode, ModeMeta> = {
  words: {
    key: 'words',
    label: 'Per Words',
    shortLabel: 'Words',
    unit: 'word',
    blurb: 'One Tagalog word at a time. The best place to get comfortable with kudlit marks and final consonants.',
    sampleLatin: 'tubig',
    sampleGlyph: 'tu',
  },
  phrases: {
    key: 'phrases',
    label: 'Per Phrases',
    shortLabel: 'Phrases',
    unit: 'phrase',
    blurb: 'Short groups of words such as greetings and everyday expressions. Read the spaces as carefully as the letters.',
    sampleLatin: 'magandang umaga',
    sampleGlyph: 'ma',
  },
  sentences: {
    key: 'sentences',
    label: 'Per Sentences',
    shortLabel: 'Sentences',
    unit: 'sentence',
    blurb: 'Complete Tagalog sentences with punctuation. A real test of reading flow and stamina.',
    sampleLatin: 'Masaya ako ngayon.',
    sampleGlyph: 'sa',
  },
  paragraphs: {
    key: 'paragraphs',
    label: 'Per Paragraphs',
    shortLabel: 'Paragraphs',
    unit: 'paragraph',
    blurb: 'Full paragraphs of connected text. The ultimate challenge for a fluent Baybayin reader.',
    sampleLatin: 'Maganda ang kalikasan.',
    sampleGlyph: 'ka',
  },
}

export interface TimerMeta {
  key: TimerKey
  label: string
  shortLabel: string
  seconds: number | null
  blurb: string
}

export const TIMER_META: TimerMeta[] = [
  { key: '30s', label: '30 secs', shortLabel: '30s', seconds: 30, blurb: 'A quick sprint' },
  { key: '1m', label: '1 min', shortLabel: '1m', seconds: 60, blurb: 'A steady pace' },
  { key: '2m30s', label: '2 min & 30 secs', shortLabel: '2m 30s', seconds: 150, blurb: 'The long haul' },
  { key: 'custom', label: 'Custom time', shortLabel: 'Custom', seconds: null, blurb: 'Choose your own limit' },
  { key: 'noTimer', label: 'No timer', shortLabel: 'No timer', seconds: null, blurb: '5 lives · lose one per wrong guess' },
]

export const TIMER_BY_KEY: Record<TimerKey, TimerMeta> = Object.fromEntries(
  TIMER_META.map((timer) => [timer.key, timer]),
) as Record<TimerKey, TimerMeta>

export interface GameConfig {
  mode: Mode
  timerKey: TimerKey
  /** Total time in seconds, or null for No Timer mode. */
  durationSec: number | null
}

export function timerLabel(key: TimerKey, durationSec: number | null): string {
  if (key === 'custom') {
    const seconds = durationSec ?? CUSTOM_DEFAULT_SEC
    const minutes = Math.floor(seconds / 60)
    const rest = seconds % 60
    if (minutes === 0) return `Custom · ${rest}s`
    return `Custom · ${minutes}m${rest ? ` ${rest}s` : ''}`
  }
  return TIMER_BY_KEY[key].label
}
