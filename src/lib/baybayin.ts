/**
 * Baybayin Unicode constants (Tagalog block, U+1700–U+171F).
 * The writing rules follow the chart used across the site:
 *  - every consonant glyph carries the inherent vowel "a"
 *  - a kudlit above the glyph changes the vowel to e/i
 *  - a kudlit below the glyph changes the vowel to o/u
 *  - a krus-kudlit (virama) below the glyph cancels the vowel
 *  - vowels that begin a syllable use the independent vowel glyphs
 *  - modern Baybayin gives R its own glyph (U+170D), keeping D and R distinct
 */
export const BB = {
  A: '\u1700',
  I: '\u1701',
  U: '\u1702',
  KA: '\u1703',
  GA: '\u1704',
  NGA: '\u1705',
  TA: '\u1706',
  DA: '\u1707',
  NA: '\u1708',
  PA: '\u1709',
  BA: '\u170A',
  MA: '\u170B',
  YA: '\u170C',
  RA: '\u170D',
  LA: '\u170E',
  WA: '\u170F',
  SA: '\u1710',
  HA: '\u1711',
  VOWEL_I: '\u1712',
  VOWEL_U: '\u1713',
  VIRAMA: '\u1714',
  PAMUDPOD: '\u1715',
  COMMA: '\u1735',
  PERIOD: '\u1736',
} as const

const CONSONANT_GLYPHS: Record<string, string> = {
  b: BB.BA,
  k: BB.KA,
  d: BB.DA,
  g: BB.GA,
  h: BB.HA,
  l: BB.LA,
  m: BB.MA,
  n: BB.NA,
  ng: BB.NGA,
  p: BB.PA,
  s: BB.SA,
  t: BB.TA,
  w: BB.WA,
  y: BB.YA,
  // Modern Baybayin adds a dedicated R glyph so D and R are distinguishable.
  r: BB.RA,
}

const VOWEL_GLYPHS: Record<string, string> = {
  a: BB.A,
  e: BB.I,
  i: BB.I,
  o: BB.U,
  u: BB.U,
}

const VOWEL_SIGNS: Record<string, string> = {
  a: '',
  e: BB.VOWEL_I,
  i: BB.VOWEL_I,
  o: BB.VOWEL_U,
  u: BB.VOWEL_U,
}

const UNSUPPORTED_LETTER = /[cfjñqvxz]/i
const UNSUPPORTED_LETTER_GLOBAL = /[cfjñqvxz]/gi

type Token = { type: 'consonant' | 'vowel'; value: string }

function tokenize(word: string): Token[] {
  const tokens: Token[] = []
  for (let i = 0; i < word.length; i++) {
    const ch = word[i]
    if (ch === 'n' && word[i + 1] === 'g') {
      tokens.push({ type: 'consonant', value: 'ng' })
      i++
      continue
    }
    if (CONSONANT_GLYPHS[ch]) {
      tokens.push({ type: 'consonant', value: ch })
    } else if (VOWEL_GLYPHS[ch]) {
      tokens.push({ type: 'vowel', value: ch })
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
      out += VOWEL_GLYPHS[token.value]
      continue
    }
    const next = tokens[i + 1]
    if (next && next.type === 'vowel') {
      out += CONSONANT_GLYPHS[token.value] + VOWEL_SIGNS[next.value]
      i++
    } else {
      out += CONSONANT_GLYPHS[token.value] + BB.VIRAMA
    }
  }
  return out
}

export interface EncodeResult {
  text: string
  unsupported: string[]
}

/**
 * Converts Tagalog written in the Latin alphabet into Baybayin Unicode text.
 * Hyphens split a word into syllable groups (pag-ibig -> pag + ibig) so that
 * prefixes such as pag-, nag- and mag- keep their final consonant.
 */
export function encodeBaybayin(input: string): EncodeResult {
  const lowered = input.toLowerCase()
  const unsupported = Array.from(new Set(lowered.match(UNSUPPORTED_LETTER_GLOBAL) ?? []))
  const cleaned = lowered.replace(/[^a-z\s-]/g, ' ')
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

/** Convenience wrapper that returns only the Baybayin text. */
export function toBaybayin(input: string): string {
  return encodeBaybayin(input).text
}

/** True when the text uses letters that the chart cannot represent. */
export function hasUnsupportedLetters(input: string): boolean {
  return UNSUPPORTED_LETTER.test(input)
}

const CONSONANT_READINGS: Record<string, string> = {
  [BB.KA]: 'k',
  [BB.GA]: 'g',
  [BB.NGA]: 'ng',
  [BB.TA]: 't',
  [BB.DA]: 'd',
  [BB.NA]: 'n',
  [BB.PA]: 'p',
  [BB.BA]: 'b',
  [BB.MA]: 'm',
  [BB.YA]: 'y',
  [BB.RA]: 'r',
  [BB.LA]: 'l',
  [BB.WA]: 'w',
  [BB.SA]: 's',
  [BB.HA]: 'h',
}

const INDEPENDENT_VOWEL_READINGS: Record<string, string> = {
  [BB.A]: 'a',
  [BB.I]: 'i',
  [BB.U]: 'u',
}

const VOWEL_SIGN_READINGS: Record<string, string> = {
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
 * Converts Baybayin Unicode text back into a Latin reading, the reverse of
 * encodeBaybayin. Each consonant carries the inherent vowel "a" unless a
 * kudlit changes it to i/u or a krus-kudlit / pamudpod (U+1714 / U+1715)
 * cancels it. Because e/i and o/u share marks, the reading uses the i and u
 * forms. Spaces, line breaks and punctuation pass through unchanged.
 */
export function decodeBaybayin(input: string): DecodeResult {
  const chars = Array.from(input)
  let text = ''
  let glyphs = 0
  const skipped = new Set<string>()

  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i]
    const consonant = CONSONANT_READINGS[ch]
    if (consonant) {
      glyphs++
      const next = chars[i + 1]
      const vowel = next ? VOWEL_SIGN_READINGS[next] : undefined
      if (vowel) {
        text += consonant + vowel
        i++
      } else if (next && VIRAMA_MARKS.has(next)) {
        text += consonant
        i++
      } else {
        text += consonant + 'a'
      }
      continue
    }
    const vowel = INDEPENDENT_VOWEL_READINGS[ch]
    if (vowel) {
      glyphs++
      text += vowel
      continue
    }
    const punctuation = PUNCTUATION_READINGS[ch]
    if (punctuation) {
      glyphs++
      text += punctuation
      continue
    }
    if (VOWEL_SIGN_READINGS[ch] || VIRAMA_MARKS.has(ch)) {
      // A kudlit or krus-kudlit with no consonant in front of it has nothing to attach to.
      skipped.add(ch)
      continue
    }
    text += ch
  }

  return { text, skipped: Array.from(skipped), glyphs }
}

/**
 * Normalizes a Latin answer for comparison: lowercase, hyphens removed,
 * punctuation treated as a space, whitespace collapsed.
 */
export function normalizeAnswer(value: string): string {
  return value
    .toLowerCase()
    .replace(/-/g, '')
    .replace(/[^a-z\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

/**
 * For every position in the expected answer, returns the set of characters
 * that are accepted there. Baybayin does not distinguish e/i or o/u, so any
 * reading that produces the same script is accepted. Modern Baybayin does
 * have separate D and R glyphs, so those two are graded strictly.
 */
export function acceptedChars(expected: string): string[] {
  const normalized = normalizeAnswer(expected)
  return Array.from(normalized, (ch) => {
    switch (ch) {
      case 'e':
      case 'i':
        return 'ei'
      case 'o':
      case 'u':
        return 'ou'
      default:
        return ch
    }
  })
}

export function isAcceptedChar(accepted: string[], index: number, ch: string): boolean {
  const set = accepted[index]
  return set !== undefined && set.includes(ch)
}

/** Checks a typed answer against the expected Latin reading. */
export function isCorrectAnswer(typed: string, expected: string): boolean {
  const normalized = normalizeAnswer(typed)
  const accepted = acceptedChars(expected)
  if (normalized.length !== accepted.length) return false
  for (let i = 0; i < accepted.length; i++) {
    if (!accepted[i].includes(normalized[i])) return false
  }
  return true
}

/** Number of words in a Latin word, phrase, sentence or paragraph. */
export function countWords(latin: string): number {
  return normalizeAnswer(latin).split(' ').filter(Boolean).length
}

/** Lowercases input and strips everything except Latin letters and spaces. */
export function sanitizeTyped(value: string): string {
  return value.toLowerCase().replace(/[^a-z\s]/g, '')
}

/**
 * Splits Latin Tagalog into the syllable chunks that each Baybayin glyph
 * represents. Example: "bundok" -> ["bu", "n", "do", "k"].
 */
export function syllableBreakdown(latin: string): string[] {
  const chunks: string[] = []
  const words = latin.toLowerCase().replace(/[^a-z\s-]/g, ' ').split(/\s+/).filter(Boolean)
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
