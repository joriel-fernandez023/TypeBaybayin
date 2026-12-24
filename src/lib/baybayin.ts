/**
 * Modern Baybayin script core.
 *
 * The app ships a custom "Modern Baybayin" font in which every syllable is a
 * single precomposed glyph in the Private Use Area (U+E000–U+E0FF):
 *  - U+E000–U+E004: independent vowels A, E, I, O, U (each distinct)
 *  - U+E010–U+E09D: 23 consonants in chart order × 6 forms
 *    (a, e, i, o, u, final consonant)
 *
 * A consonant glyph already carries the inherent vowel "a". Four distinct
 * kudlit marks change that vowel: a bar above for E, a ring above for I, a
 * ring below for O and a bar below for U. A small x-shaped kudlit below
 * cancels the vowel and marks a final consonant.
 *
 * e/i and o/u are never interchangeable, and D/R are graded strictly.
 * Pasting legacy Unicode Baybayin (U+1700–U+1715, plus krus-kudlit U+1714 and
 * pamudpod U+1715) still decodes; its shared marks read as i and u.
 */
export const BB = {
  // Independent vowels (Modern Baybayin PUA)
  A: '\uE000',
  E: '\uE001',
  I: '\uE002',
  O: '\uE003',
  U: '\uE004',
  // Legacy Unicode Baybayin (used only for decoding pasted text)
  LEGACY_A: '\u1700',
  LEGACY_I: '\u1701',
  LEGACY_U: '\u1702',
  VOWEL_I: '\u1712',
  VOWEL_U: '\u1713',
  VIRAMA: '\u1714',
  PAMUDPOD: '\u1715',
  COMMA: '\u1735',
  PERIOD: '\u1736',
} as const

/** Consonants in the exact order of the Modern Baybayin chart. */
export const CONSONANT_ORDER = [
  'b',
  'c',
  'd',
  'f',
  'g',
  'h',
  'j',
  'k',
  'l',
  'm',
  'n',
  'ñ',
  'ng',
  'p',
  'q',
  'r',
  's',
  't',
  'v',
  'w',
  'x',
  'y',
  'z',
] as const
export type ConsonantKey = (typeof CONSONANT_ORDER)[number]

export const VOWEL_FORMS = ['a', 'e', 'i', 'o', 'u'] as const
export type VowelForm = (typeof VOWEL_FORMS)[number]

export const SYLLABLE_FORMS = ['a', 'e', 'i', 'o', 'u', 'final'] as const
export type SyllableForm = (typeof SYLLABLE_FORMS)[number]

export const INDEPENDENT_VOWEL_GLYPHS: Record<VowelForm, string> = {
  a: BB.A,
  e: BB.E,
  i: BB.I,
  o: BB.O,
  u: BB.U,
}

const CONSONANT_INDEX: Record<ConsonantKey, number> = Object.fromEntries(
  CONSONANT_ORDER.map((key, index) => [key, index]),
) as Record<ConsonantKey, number>

/** PUA code point for one consonant form. */
export function consonantCodePoint(key: ConsonantKey, form: SyllableForm): number {
  return 0xe010 + CONSONANT_INDEX[key] * SYLLABLE_FORMS.length + SYLLABLE_FORMS.indexOf(form)
}

/** The precomposed glyph for a consonant syllable (or final consonant). */
export function consonantGlyph(key: ConsonantKey, form: SyllableForm): string {
  return String.fromCodePoint(consonantCodePoint(key, form))
}

/** PUA code point for an independent vowel. */
export function vowelCodePoint(vowel: VowelForm): number {
  return 0xe000 + VOWEL_FORMS.indexOf(vowel)
}

/** Human-readable code point label, e.g. "U+E010". */
export function codePointLabel(codePoint: number): string {
  return `U+${codePoint.toString(16).toUpperCase().padStart(4, '0')}`
}

/** Reading of a consonant syllable: ba, be, bi, bo, bu, or final b. */
export function syllableReading(key: ConsonantKey, form: SyllableForm): string {
  return form === 'final' ? key : `${key}${form}`
}

/** Complete PUA glyph → Latin reading table. */
export const PUA_READINGS: Record<string, string> = (() => {
  const table: Record<string, string> = {}
  for (const vowel of VOWEL_FORMS) table[INDEPENDENT_VOWEL_GLYPHS[vowel]] = vowel
  for (const key of CONSONANT_ORDER) {
    for (const form of SYLLABLE_FORMS) table[consonantGlyph(key, form)] = syllableReading(key, form)
  }
  return table
})()

const CONSONANTS = new Set<string>(CONSONANT_ORDER)
const VOWELS = new Set<string>(VOWEL_FORMS)

type Token = { type: 'consonant'; value: ConsonantKey } | { type: 'vowel'; value: VowelForm }

function tokenize(word: string): Token[] {
  const tokens: Token[] = []
  for (let i = 0; i < word.length; i++) {
    const ch = word[i]
    if (ch === 'n' && word[i + 1] === 'g') {
      tokens.push({ type: 'consonant', value: 'ng' })
      i++
      continue
    }
    if (ch === 'ñ') {
      tokens.push({ type: 'consonant', value: 'ñ' })
    } else if (CONSONANTS.has(ch)) {
      tokens.push({ type: 'consonant', value: ch as ConsonantKey })
    } else if (VOWELS.has(ch)) {
      tokens.push({ type: 'vowel', value: ch as VowelForm })
    }
  }
  return tokens
}

function encodeWord(word: string): string {
  const tokens = tokenize(word)
  let out = ''
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i]
    if (token.type === 'vowel') {
      out += INDEPENDENT_VOWEL_GLYPHS[token.value]
      continue
    }
    const next = tokens[i + 1]
    if (next && next.type === 'vowel') {
      out += consonantGlyph(token.value, next.value)
      i++
    } else {
      out += consonantGlyph(token.value, 'final')
    }
  }
  return out
}

export interface EncodeResult {
  text: string
  unsupported: string[]
}

/** Finds Latin letters outside the 28-letter Modern Baybayin alphabet (A–Z + Ñ). */
function findUnsupported(input: string): string[] {
  const unsupported = new Set<string>()
  for (const ch of Array.from(input.toLowerCase().normalize('NFC'))) {
    if (/\p{L}/u.test(ch) && !/[a-zñ]/.test(ch)) unsupported.add(ch)
  }
  return Array.from(unsupported)
}

/**
 * Converts Tagalog or English written in Latin letters into Modern Baybayin
 * PUA text. Every word is written syllable by syllable; English words are
 * simply spelled letter by letter through the same abugida rules. Hyphens
 * keep word parts separate (pag-ibig -> pag + ibig) so a final consonant is
 * not swallowed by the next vowel.
 */
export function encodeBaybayin(input: string): EncodeResult {
  const lowered = input.toLowerCase().normalize('NFC')
  const unsupported = findUnsupported(lowered)
  const cleaned = lowered.replace(/[^a-zñ\s-]/g, ' ')
  const words = cleaned
    .split(/\s+/)
    .map((word) => word.replace(/^-+|-+$/g, ''))
    .filter(Boolean)
    .map((word) =>
      word
        .split('-')
        .filter(Boolean)
        .map((part) => encodeWord(part))
        .join(''),
    )
    .filter(Boolean)
  return { text: words.join(' '), unsupported }
}

/**
 * Converts Latin text into Modern Baybayin while keeping everything that is
 * not a supported Latin letter intact: digits, punctuation, symbols, hyphens,
 * line breaks and unsupported letters all stay in place. Used by the
 * translator sandbox and the document translator so documents keep their
 * numbers, punctuation and formatting marks.
 */
export function encodeBaybayinPreserving(input: string): EncodeResult {
  const normalized = input.normalize('NFC')
  const unsupported = new Set<string>()
  let out = ''
  let run = ''

  const flush = () => {
    if (!run) return
    out += encodeWord(run)
    run = ''
  }

  for (const ch of Array.from(normalized)) {
    const lower = ch.toLowerCase()
    if (/^[a-zñ]$/.test(lower)) {
      run += lower
      continue
    }
    flush()
    if (/\p{L}/u.test(ch)) {
      unsupported.add(lower)
      out += ch
    } else {
      out += ch
    }
  }
  flush()

  return { text: out, unsupported: Array.from(unsupported) }
}

/** Convenience wrapper that returns only the Baybayin text. */
export function toBaybayin(input: string): string {
  return encodeBaybayin(input).text
}

/** True when the text uses letters outside the Modern Baybayin alphabet. */
export function hasUnsupportedLetters(input: string): boolean {
  return findUnsupported(input).length > 0
}

/* ------------------------------ decoding ------------------------------ */

const LEGACY_CONSONANT_READINGS: Record<string, string> = {
  '\u1703': 'k',
  '\u1704': 'g',
  '\u1705': 'ng',
  '\u1706': 't',
  '\u1707': 'd',
  '\u1708': 'n',
  '\u1709': 'p',
  '\u170A': 'b',
  '\u170B': 'm',
  '\u170C': 'y',
  '\u170D': 'r',
  '\u170E': 'l',
  '\u170F': 'w',
  '\u1710': 's',
  '\u1711': 'h',
}

const LEGACY_VOWEL_READINGS: Record<string, string> = {
  [BB.LEGACY_A]: 'a',
  [BB.LEGACY_I]: 'i',
  [BB.LEGACY_U]: 'u',
}

// Classical Baybayin shared one mark for e/i and one for o/u, so pasted
// legacy text reads with the i and u forms.
const LEGACY_VOWEL_SIGN_READINGS: Record<string, string> = {
  [BB.VOWEL_I]: 'i',
  [BB.VOWEL_U]: 'u',
}

const VIRAMA_MARKS = new Set<string>([BB.VIRAMA, BB.PAMUDPOD])

const PUNCTUATION_READINGS: Record<string, string> = {
  [BB.COMMA]: ',',
  [BB.PERIOD]: '.',
}

export interface DecodeResult {
  /** Latin reading; spaces, line breaks and non-Baybayin characters are kept as typed. */
  text: string
  /** Baybayin marks that had no consonant to attach to and were skipped. */
  skipped: string[]
  /** Number of Baybayin letters and punctuation marks that were read. */
  glyphs: number
}

/**
 * Converts Baybayin text back into a Latin reading — the reverse of
 * encodeBaybayin for this app's Modern Baybayin text, with fallback support
 * for legacy Unicode Baybayin (U+1700–U+1715). Modern glyphs keep every vowel
 * and final consonant exact; legacy shared marks read as i and u. Spaces,
 * line breaks and punctuation pass through unchanged.
 */
export function decodeBaybayin(input: string): DecodeResult {
  const chars = Array.from(input)
  let text = ''
  let glyphs = 0
  const skipped = new Set<string>()

  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i]
    const modern = PUA_READINGS[ch]
    if (modern) {
      glyphs++
      text += modern
      continue
    }
    const legacyConsonant = LEGACY_CONSONANT_READINGS[ch]
    if (legacyConsonant) {
      glyphs++
      const next = chars[i + 1]
      const vowel = next ? LEGACY_VOWEL_SIGN_READINGS[next] : undefined
      if (vowel) {
        text += legacyConsonant + vowel
        i++
      } else if (next && VIRAMA_MARKS.has(next)) {
        text += legacyConsonant
        i++
      } else {
        text += legacyConsonant + 'a'
      }
      continue
    }
    const legacyVowel = LEGACY_VOWEL_READINGS[ch]
    if (legacyVowel) {
      glyphs++
      text += legacyVowel
      continue
    }
    const punctuation = PUNCTUATION_READINGS[ch]
    if (punctuation) {
      glyphs++
      text += punctuation
      continue
    }
    if (LEGACY_VOWEL_SIGN_READINGS[ch] || VIRAMA_MARKS.has(ch)) {
      // A kudlit with no consonant in front of it has nothing to attach to.
      skipped.add(ch)
      continue
    }
    text += ch
  }

  return { text, skipped: Array.from(skipped), glyphs }
}

/* --------------------------- answers & grading --------------------------- */

/**
 * Normalizes a Latin answer for comparison: lowercase, hyphens removed,
 * punctuation treated as a space, whitespace collapsed. Ñ is preserved.
 */
export function normalizeAnswer(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFC')
    .replace(/-/g, '')
    .replace(/[^a-zñ\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * For every position in the expected answer, returns the set of characters
 * accepted there. Modern Baybayin writes every vowel and D/R distinctly, so
 * each position accepts only the exact character.
 */
export function acceptedChars(expected: string): string[] {
  return Array.from(normalizeAnswer(expected))
}

export function isAcceptedChar(accepted: string[], index: number, ch: string): boolean {
  const set = accepted[index]
  return set !== undefined && set === ch
}

/** Checks a typed answer against the expected Latin reading (strict). */
export function isCorrectAnswer(typed: string, expected: string): boolean {
  const normalized = normalizeAnswer(typed)
  const accepted = acceptedChars(expected)
  if (normalized.length !== accepted.length) return false
  for (let i = 0; i < accepted.length; i++) {
    if (accepted[i] !== normalized[i]) return false
  }
  return true
}

/** Number of words in a Latin word, phrase, sentence or paragraph. */
export function countWords(latin: string): number {
  return normalizeAnswer(latin).split(' ').filter(Boolean).length
}

/** Lowercases input and strips everything except Latin letters (a–z, ñ) and spaces. */
export function sanitizeTyped(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFC')
    .replace(/[^a-zñ\s]/g, '')
}

/**
 * Splits Latin text into the syllable chunks that each Baybayin glyph
 * represents. Example: "bundok" -> ["bu", "n", "do", "k"].
 */
export function syllableBreakdown(latin: string): string[] {
  const chunks: string[] = []
  const words = latin
    .toLowerCase()
    .normalize('NFC')
    .replace(/[^a-zñ\s-]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
  for (const word of words) {
    for (const segment of word.split('-').filter(Boolean)) {
      const tokens = tokenize(segment)
      for (let i = 0; i < tokens.length; i++) {
        const token = tokens[i]
        if (token.type === 'vowel') {
          chunks.push(token.value)
          continue
        }
        const next = tokens[i + 1]
        if (next && next.type === 'vowel') {
          chunks.push(token.value + next.value)
          i++
        } else {
          chunks.push(token.value)
        }
      }
    }
  }
  return chunks
}

export interface KeystrokeTally {
  clean: number
  errors: number
}

/**
 * Grades the difference between two sanitized input values.
 * Appended characters are clean when they match the accepted character at
 * their position; wrong characters, corrections (backspaces) and extra
 * characters typed past the end all count as errors.
 */
export function gradeTransition(
  accepted: string[],
  previous: string,
  rawNext: string,
): { value: string; tally: KeystrokeTally } {
  const next = sanitizeTyped(rawNext)
  const tally: KeystrokeTally = { clean: 0, errors: 0 }
  if (next === previous) return { value: previous, tally }

  let prefix = 0
  while (prefix < previous.length && prefix < next.length && previous[prefix] === next[prefix]) {
    prefix++
  }

  // Pure append (the usual case while typing).
  if (prefix === previous.length) {
    const appended = next.slice(previous.length)
    const room = Math.max(0, accepted.length - previous.length)
    const used = appended.slice(0, room)
    for (const ch of appended.slice(room)) {
      void ch
      tally.errors++
    }
    for (let i = 0; i < used.length; i++) {
      if (isAcceptedChar(accepted, previous.length + i, used[i])) tally.clean++
      else tally.errors++
    }
    return { value: previous + used, tally }
  }

  // Pure deletion: every removed character counts as an unclean keystroke.
  if (prefix === next.length) {
    tally.errors += previous.length - next.length
    return { value: next, tally }
  }

  // Replacement (selection, autocomplete, etc.): removal + insertion.
  tally.errors += previous.length - prefix
  const room = Math.max(0, accepted.length - prefix)
  const appended = next.slice(prefix)
  const used = appended.slice(0, room)
  for (const ch of appended.slice(room)) {
    void ch
    tally.errors++
  }
  for (let i = 0; i < used.length; i++) {
    if (isAcceptedChar(accepted, prefix + i, used[i])) tally.clean++
    else tally.errors++
  }
  return { value: previous.slice(0, prefix) + used, tally }
}
