export const LANGUAGES = ['tagalog', 'english'] as const
export type Language = (typeof LANGUAGES)[number]

export const LANGUAGE_META: Record<Language, { label: string; description: string }> = {
  tagalog: {
    label: 'Tagalog',
    description: 'Read Tagalog words, phrases, sentences and paragraphs.',
  },
  english: {
    label: 'English',
    description: 'Read English words, phrases, sentences and paragraphs, spelled letter by letter.',
  },
}

export const MODES = ['words', 'phrases', 'sentences', 'paragraphs'] as const
export type Mode = (typeof MODES)[number]

export const TIMER_KEYS = ['30s', '1m', '2m30s', 'custom', 'noTimer'] as const
export type TimerKey = (typeof TIMER_KEYS)[number]

export const CUSTOM_MIN_SEC = 10
export const CUSTOM_MAX_SEC = 1800
export const CUSTOM_DEFAULT_SEC = 90
export const NO_TIMER_LIVES = 5

/** Language-independent details of each play mode. */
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

type ModeBase = Pick<ModeMeta, 'key' | 'label' | 'shortLabel' | 'unit'>
type ModeCopy = Pick<ModeMeta, 'blurb' | 'sampleLatin' | 'sampleGlyph'>

export const MODE_META: Record<Mode, ModeBase> = {
  words: { key: 'words', label: 'Per Words', shortLabel: 'Words', unit: 'word' },
  phrases: { key: 'phrases', label: 'Per Phrases', shortLabel: 'Phrases', unit: 'phrase' },
  sentences: { key: 'sentences', label: 'Per Sentences', shortLabel: 'Sentences', unit: 'sentence' },
  paragraphs: { key: 'paragraphs', label: 'Per Paragraphs', shortLabel: 'Paragraphs', unit: 'paragraph' },
}

export const MODE_COPY: Record<Language, Record<Mode, ModeCopy>> = {
  tagalog: {
    words: {
      blurb:
        'One Tagalog word at a time. The best place to get comfortable with the vowel marks and final consonants.',
      sampleLatin: 'tubig',
      sampleGlyph: 'tu',
    },
    phrases: {
      blurb:
        'Short groups of Tagalog words such as greetings and everyday expressions. Read the spaces as carefully as the letters.',
      sampleLatin: 'magandang umaga',
      sampleGlyph: 'ma',
    },
    sentences: {
      blurb: 'Complete Tagalog sentences with punctuation. A real test of reading flow and stamina.',
      sampleLatin: 'Masaya ako ngayon.',
      sampleGlyph: 'sa',
    },
    paragraphs: {
      blurb: 'Full paragraphs of connected Tagalog text. The ultimate challenge for a fluent Baybayin reader.',
      sampleLatin: 'Maganda ang kalikasan.',
      sampleGlyph: 'ka',
    },
  },
  english: {
    words: {
      blurb:
        'One English word at a time, spelled letter by letter through the same abugida rules. Great for practising C, F, J, Q, V, X and Z.',
      sampleLatin: 'zebra',
      sampleGlyph: 'ze',
    },
    phrases: {
      blurb:
        'Short English expressions spelled letter by letter. Read every vowel mark and final consonant exactly.',
      sampleLatin: 'quiet forest',
      sampleGlyph: 'qu',
    },
    sentences: {
      blurb: 'Complete English sentences with punctuation. A steady test of reading flow across longer spellings.',
      sampleLatin: 'The quick fox jumps.',
      sampleGlyph: 'ju',
    },
    paragraphs: {
      blurb: 'Full paragraphs of connected English text. The ultimate challenge for a fluent Baybayin reader.',
      sampleLatin: 'The quiet meadow is full of flowers.',
      sampleGlyph: 'me',
    },
  },
}

/** Full metadata for one mode in the chosen vocabulary language. */
export function modeMeta(language: Language, mode: Mode): ModeMeta {
  return { ...MODE_META[mode], ...MODE_COPY[language][mode] }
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
  language: Language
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
