import { describe, expect, it } from 'vitest'
import {
  BB,
  CONSONANT_ORDER,
  SYLLABLE_FORMS,
  acceptedChars,
  consonantGlyph,
  countWords,
  decodeBaybayin,
  encodeBaybayin,
  encodeBaybayinPreserving,
  gradeTransition,
  hasUnsupportedLetters,
  isCorrectAnswer,
  normalizeAnswer,
  sanitizeTyped,
  syllableBreakdown,
  toBaybayin,
} from './baybayin'

const LEGACY_BA = '\u170A'
const LEGACY_KA = '\u1703'
const LEGACY_DA = '\u1707'
const LEGACY_RA = '\u170D'

describe('modern chart alphabet', () => {
  it('has 23 consonants in chart order, including the eight new letters', () => {
    expect(CONSONANT_ORDER).toHaveLength(23)
    expect(CONSONANT_ORDER[0]).toBe('b')
    expect(CONSONANT_ORDER[CONSONANT_ORDER.length - 1]).toBe('z')
    for (const letter of ['c', 'f', 'j', 'ñ', 'q', 'v', 'x', 'z']) {
      expect(CONSONANT_ORDER).toContain(letter)
    }
    expect(CONSONANT_ORDER.indexOf('ñ')).toBe(CONSONANT_ORDER.indexOf('n') + 1)
    expect(CONSONANT_ORDER.indexOf('ng')).toBe(CONSONANT_ORDER.indexOf('ñ') + 1)
    expect(SYLLABLE_FORMS).toEqual(['a', 'e', 'i', 'o', 'u', 'final'])
  })

  it('gives every glyph a distinct code point', () => {
    const glyphs = new Set<string>([BB.A, BB.E, BB.I, BB.O, BB.U])
    for (const key of CONSONANT_ORDER) {
      for (const form of SYLLABLE_FORMS) glyphs.add(consonantGlyph(key, form))
    }
    expect(glyphs.size).toBe(5 + 23 * 6)
  })
})

describe('toBaybayin', () => {
  it('writes basic syllables with the inherent a', () => {
    expect(toBaybayin('ba')).toBe(consonantGlyph('b', 'a'))
    expect(toBaybayin('ka')).toBe(consonantGlyph('k', 'a'))
    expect(toBaybayin('nga')).toBe(consonantGlyph('ng', 'a'))
    expect(toBaybayin('ña')).toBe(consonantGlyph('ñ', 'a'))
  })

  it('uses a distinct glyph for each of the five vowels', () => {
    const forms = ['a', 'e', 'i', 'o', 'u'].map((form) =>
      toBaybayin(`b${form}`),
    )
    expect(forms).toEqual(SYLLABLE_FORMS.slice(0, 5).map((form) => consonantGlyph('b', form)))
    expect(new Set(forms).size).toBe(5)
    expect(toBaybayin('be')).not.toBe(toBaybayin('bi'))
    expect(toBaybayin('bo')).not.toBe(toBaybayin('bu'))
  })

  it('uses independent vowel glyphs when a syllable starts with a vowel', () => {
    expect(toBaybayin('a')).toBe(BB.A)
    expect(toBaybayin('e')).toBe(BB.E)
    expect(toBaybayin('i')).toBe(BB.I)
    expect(toBaybayin('o')).toBe(BB.O)
    expect(toBaybayin('u')).toBe(BB.U)
    expect(new Set([BB.A, BB.E, BB.I, BB.O, BB.U]).size).toBe(5)
  })

  it('cancels the vowel of final consonants with the x-shaped kudlit', () => {
    expect(toBaybayin('b')).toBe(consonantGlyph('b', 'final'))
    expect(toBaybayin('sulat')).toBe(
      consonantGlyph('s', 'u') + consonantGlyph('l', 'a') + consonantGlyph('t', 'final'),
    )
    expect(toBaybayin('bundok')).toBe(
      consonantGlyph('b', 'u') +
        consonantGlyph('n', 'final') +
        consonantGlyph('d', 'o') +
        consonantGlyph('k', 'final'),
    )
    expect(toBaybayin('kambing')).toBe(
      consonantGlyph('k', 'a') +
        consonantGlyph('m', 'final') +
        consonantGlyph('b', 'i') +
        consonantGlyph('ng', 'final'),
    )
  })

  it('reads independent vowels and ng as single glyphs', () => {
    expect(toBaybayin('ikaw')).toBe(BB.I + consonantGlyph('k', 'a') + consonantGlyph('w', 'final'))
    expect(toBaybayin('tao')).toBe(consonantGlyph('t', 'a') + BB.O)
    expect(toBaybayin('oo')).toBe(BB.O + BB.O)
    expect(toBaybayin('paaralan')).toBe(
      consonantGlyph('p', 'a') +
        BB.A +
        consonantGlyph('r', 'a') +
        consonantGlyph('l', 'a') +
        consonantGlyph('n', 'final'),
    )
    expect(toBaybayin('ngayon')).toBe(
      consonantGlyph('ng', 'a') + consonantGlyph('y', 'o') + consonantGlyph('n', 'final'),
    )
    expect(toBaybayin('tanghali')).toBe(
      consonantGlyph('t', 'a') +
        consonantGlyph('ng', 'final') +
        consonantGlyph('h', 'a') +
        consonantGlyph('l', 'i'),
    )
  })

  it('keeps R and D separate glyphs', () => {
    expect(toBaybayin('araw')).toBe(BB.A + consonantGlyph('r', 'a') + consonantGlyph('w', 'final'))
    expect(toBaybayin('adaw')).toBe(BB.A + consonantGlyph('d', 'a') + consonantGlyph('w', 'final'))
    expect(toBaybayin('araw')).not.toBe(toBaybayin('adaw'))
    expect(toBaybayin('ra')).not.toBe(toBaybayin('da'))
  })

  it('writes the new consonants as their own glyphs', () => {
    expect(toBaybayin('ca')).toBe(consonantGlyph('c', 'a'))
    expect(toBaybayin('ca')).not.toBe(toBaybayin('ka'))
    expect(toBaybayin('fa')).not.toBe(toBaybayin('pa'))
    expect(toBaybayin('ja')).not.toBe(toBaybayin('ya'))
    expect(toBaybayin('va')).not.toBe(toBaybayin('ba'))
    expect(toBaybayin('xa')).not.toBe(toBaybayin('za'))
    expect(toBaybayin('ña')).not.toBe(toBaybayin('nga'))
    expect(toBaybayin('qa')).not.toBe(toBaybayin('ka'))
  })

  it('keeps hyphenated word parts separate', () => {
    expect(toBaybayin('pag-ibig')).toBe(
      consonantGlyph('p', 'a') +
        consonantGlyph('g', 'final') +
        BB.I +
        consonantGlyph('b', 'i') +
        consonantGlyph('g', 'final'),
    )
    expect(toBaybayin('nag-aaral')).toBe(
      consonantGlyph('n', 'a') +
        consonantGlyph('g', 'final') +
        BB.A +
        BB.A +
        consonantGlyph('r', 'a') +
        consonantGlyph('l', 'final'),
    )
  })

  it('separates words with spaces and strips punctuation', () => {
    expect(toBaybayin('Masaya ako ngayon.')).toBe(
      [toBaybayin('masaya'), toBaybayin('ako'), toBaybayin('ngayon')].join(' '),
    )
  })

  it('spells English words letter by letter through the same rules', () => {
    expect(toBaybayin('cat')).toBe(consonantGlyph('c', 'a') + consonantGlyph('t', 'final'))
    expect(toBaybayin('fox')).toBe(consonantGlyph('f', 'o') + consonantGlyph('x', 'final'))
    expect(toBaybayin('quick')).toBe(
      consonantGlyph('q', 'u') +
        BB.I +
        consonantGlyph('c', 'final') +
        consonantGlyph('k', 'final'),
    )
    expect(toBaybayin('zebra')).toBe(
      consonantGlyph('z', 'e') +
        consonantGlyph('b', 'final') +
        consonantGlyph('r', 'a'),
    )
    for (const word of ['cat', 'fox', 'zebra', 'quick', 'queen', 'juice', 'yellow', 'puzzle', 'mountain', 'city']) {
      expect(decodeBaybayin(toBaybayin(word)).text, word).toBe(word)
    }
  })

  it('supports every letter A–Z plus Ñ, and reports letters outside the alphabet', () => {
    expect(hasUnsupportedLetters('Vicente at Jose')).toBe(false)
    const result = encodeBaybayin('Vicente at Jose')
    expect(result.unsupported).toEqual([])
    expect(result.text).not.toMatch(/[a-z]/i)
    expect(encodeBaybayin('niño').unsupported).toEqual([])
    expect(hasUnsupportedLetters('café')).toBe(true)
    expect(encodeBaybayin('café').unsupported).toEqual(['é'])
  })
})

describe('decodeBaybayin', () => {
  it('round-trips Modern Baybayin with every vowel and final consonant exact', () => {
    expect(decodeBaybayin(toBaybayin('be bi bo bu')).text).toBe('be bi bo bu')
    expect(decodeBaybayin(toBaybayin('kape puso bili buko')).text).toBe('kape puso bili buko')
    expect(decodeBaybayin(toBaybayin('bundok kambing')).text).toBe('bundok kambing')
    expect(decodeBaybayin(toBaybayin('araw')).text).toBe('araw')
    expect(decodeBaybayin(toBaybayin('salamat')).text).toBe('salamat')
    expect(decodeBaybayin(toBaybayin('pag-ibig')).text).toBe('pagibig')
  })

  it('reads legacy Unicode Baybayin, treating shared marks as i and u', () => {
    expect(decodeBaybayin('ᜐᜎᜋᜆ᜔').text).toBe('salamat')
    expect(decodeBaybayin('ᜋᜄᜈ᜔ᜇᜅ᜔ ᜂᜋᜄ').text).toBe('magandang umaga')
    expect(decodeBaybayin(`${LEGACY_BA}${BB.VOWEL_I}`).text).toBe('bi')
    expect(decodeBaybayin(`${LEGACY_BA}${BB.VOWEL_U}`).text).toBe('bu')
    expect(decodeBaybayin(`${LEGACY_RA}${BB.VOWEL_I}${LEGACY_KA}${BB.VOWEL_U}`).text).toBe('riku')
    expect(decodeBaybayin(`${LEGACY_BA}${BB.VIRAMA}`).text).toBe('b')
    expect(decodeBaybayin(`${LEGACY_BA}${BB.PAMUDPOD}`).text).toBe('b')
    expect(decodeBaybayin(`${LEGACY_RA}${BB.PAMUDPOD}`).text).toBe('r')
    expect(decodeBaybayin(`${LEGACY_DA}${BB.VIRAMA}`).text).toBe('d')
    expect(decodeBaybayin(`${BB.LEGACY_A} ${BB.LEGACY_I} ${BB.LEGACY_U}`).text).toBe('a i u')
  })

  it('reads independent vowels and the ng glyph', () => {
    expect(decodeBaybayin(toBaybayin('ikaw')).text).toBe('ikaw')
    expect(decodeBaybayin(toBaybayin('ngiti')).text).toBe('ngiti')
    expect(decodeBaybayin(toBaybayin('tanghali')).text).toBe('tanghali')
    expect(decodeBaybayin(`${BB.I} ${BB.O}`).text).toBe('i o')
    expect(decodeBaybayin(`${consonantGlyph('ng', 'final')}`).text).toBe('ng')
  })

  it('keeps spaces, line breaks and non-Baybayin punctuation', () => {
    const paragraph = `${toBaybayin('salamat')} ${toBaybayin('mabuhay')}\n${toBaybayin('kumusta ka')}`
    expect(decodeBaybayin(paragraph).text).toBe('salamat mabuhay\nkumusta ka')
    expect(decodeBaybayin(`“${toBaybayin('salamat')}!”`).text).toBe('“salamat!”')
    expect(decodeBaybayin(`${BB.PERIOD} ${BB.COMMA}`).text).toBe('. ,')
    expect(decodeBaybayin('plain latin text').text).toBe('plain latin text')
  })

  it('reports stray legacy marks and counts only decoded Baybayin glyphs', () => {
    const result = decodeBaybayin(`${BB.VOWEL_I}${toBaybayin('salamat')}${BB.VIRAMA}`)
    expect(result.text).toBe('salamat')
    expect(result.skipped).toEqual([BB.VOWEL_I, BB.VIRAMA])
    expect(result.glyphs).toBe(4)
    expect(decodeBaybayin('').glyphs).toBe(0)
    expect(decodeBaybayin('  hello ').glyphs).toBe(0)
  })
})

describe('answer checking', () => {
  it('grades vowels strictly — e is not i and o is not u', () => {
    expect(isCorrectAnswer('bebe', 'bebe')).toBe(true)
    expect(isCorrectAnswer('bibi', 'bibi')).toBe(true)
    expect(isCorrectAnswer('bibi', 'bebe')).toBe(false)
    expect(isCorrectAnswer('bebe', 'bibi')).toBe(false)
    expect(isCorrectAnswer('bob o', 'bubo')).toBe(false)
    expect(isCorrectAnswer('bobo', 'bubu')).toBe(false)
    expect(isCorrectAnswer('buko', 'buko')).toBe(true)
    expect(isCorrectAnswer('boko', 'buko')).toBe(false)
  })

  it('grades d and r strictly while ignoring case and punctuation', () => {
    expect(isCorrectAnswer('araw', 'araw')).toBe(true)
    expect(isCorrectAnswer('adaw', 'araw')).toBe(false)
    expect(isCorrectAnswer('araw', 'adaw')).toBe(false)
    expect(isCorrectAnswer('TUBIG!', 'tubig')).toBe(true)
    expect(isCorrectAnswer('pag-ibig', 'pagibig')).toBe(true)
    expect(isCorrectAnswer('pagibig', 'pag-ibig')).toBe(true)
    expect(isCorrectAnswer('Quiet!', 'quiet')).toBe(true)
  })

  it('rejects wrong letters, wrong punctuation spacing and missing letters', () => {
    expect(isCorrectAnswer('tuvig', 'tubig')).toBe(false)
    expect(isCorrectAnswer('tubi', 'tubig')).toBe(false)
    expect(isCorrectAnswer('ma hal', 'mahal')).toBe(false)
    expect(isCorrectAnswer('cafe', 'café')).toBe(false)
  })

  it('builds strict single-character accepted sets per normalized position', () => {
    expect(acceptedChars('bebe')).toEqual(['b', 'e', 'b', 'e'])
    expect(acceptedChars('araw')).toEqual(['a', 'r', 'a', 'w'])
    expect(acceptedChars('niño')).toEqual(['n', 'i', 'ñ', 'o'])
    expect(normalizeAnswer('  Magandang   UMAGA, po! ')).toBe('magandang umaga po')
    expect(sanitizeTyped('Ma-Hal! 7Kita')).toBe('mahal kita')
    expect(sanitizeTyped('Niño')).toBe('niño')
  })
})

describe('gradeTransition', () => {
  const accepted = acceptedChars('tubig') // t | u | b | i | g

  it('counts clean keystrokes while appending correct characters', () => {
    expect(gradeTransition(accepted, '', 't')).toEqual({ value: 't', tally: { clean: 1, errors: 0 } })
    expect(gradeTransition(accepted, 't', 'tu')).toEqual({ value: 'tu', tally: { clean: 1, errors: 0 } })
    expect(gradeTransition(accepted, 'tub', 'tubi')).toEqual({ value: 'tubi', tally: { clean: 1, errors: 0 } })
    expect(gradeTransition(accepted, 'tubig', 'tubig')).toEqual({ value: 'tubig', tally: { clean: 0, errors: 0 } })
  })

  it('counts a wrong vowel or consonant as an error even if it is a valid reading elsewhere', () => {
    expect(gradeTransition(accepted, 't', 'to')).toEqual({ value: 'to', tally: { clean: 0, errors: 1 } })
    expect(gradeTransition(accepted, 'tubi', 'tubig')).toEqual({ value: 'tubig', tally: { clean: 1, errors: 0 } })
    expect(gradeTransition(accepted, 'tube', 'tuber')).toEqual({
      value: 'tuber',
      tally: { clean: 0, errors: 1 },
    })
  })

  it('counts typing d for an expected r as an error', () => {
    const rAccepted = acceptedChars('araw')
    expect(gradeTransition(rAccepted, 'a', 'ar')).toEqual({ value: 'ar', tally: { clean: 1, errors: 0 } })
    expect(gradeTransition(rAccepted, 'a', 'ad')).toEqual({ value: 'ad', tally: { clean: 0, errors: 1 } })
  })

  it('treats replacing a character as a deletion plus an insertion', () => {
    expect(gradeTransition(accepted, 'tubo', 'tubu')).toEqual({ value: 'tubu', tally: { clean: 0, errors: 2 } })
    expect(gradeTransition(accepted, 'tubo', 'tubi')).toEqual({ value: 'tubi', tally: { clean: 1, errors: 1 } })
  })

  it('keeps wrong letters visible but counts them and their correction as errors', () => {
    expect(gradeTransition(accepted, 'tu', 'tuv')).toEqual({ value: 'tuv', tally: { clean: 0, errors: 1 } })
    expect(gradeTransition(accepted, 'tuv', 'tu')).toEqual({ value: 'tu', tally: { clean: 0, errors: 1 } })
    expect(gradeTransition(accepted, 'tub', 'tu')).toEqual({ value: 'tu', tally: { clean: 0, errors: 1 } })
  })

  it('rejects characters typed past the end but records the error', () => {
    expect(gradeTransition(accepted, 'tubig', 'tubigx')).toEqual({ value: 'tubig', tally: { clean: 0, errors: 1 } })
  })

  it('strips punctuation and digits without recording keystrokes', () => {
    expect(gradeTransition(accepted, 'tu', 'tu!7')).toEqual({ value: 'tu', tally: { clean: 0, errors: 0 } })
  })
})

describe('encodeBaybayinPreserving', () => {
  it('keeps digits, punctuation, symbols and line breaks intact', () => {
    const result = encodeBaybayinPreserving('Salamat, 2026!\nMagandang umaga (po)? 50% #1')
    expect(result.text).toBe(
      `${toBaybayin('salamat')}, 2026!\n${toBaybayin('magandang umaga')} (${toBaybayin('po')})? 50% #1`,
    )
    expect(result.unsupported).toEqual([])
  })

  it('keeps hyphens visible while still separating syllable groups', () => {
    expect(encodeBaybayinPreserving('pag-ibig').text).toBe(
      `${toBaybayin('pag')}-${toBaybayin('ibig')}`,
    )
    expect(decodeBaybayin(encodeBaybayinPreserving('pag-ibig').text).text).toBe('pag-ibig')
  })

  it('preserves unsupported letters and reports them', () => {
    const result = encodeBaybayinPreserving('café crème')
    expect(result.text).toBe(`${toBaybayin('caf')}é ${toBaybayin('cr')}è${toBaybayin('me')}`)
    expect(result.unsupported).toEqual(['é', 'è'])
  })

  it('preserves tabs and multiple spaces', () => {
    expect(encodeBaybayinPreserving('ba\t\tka  po').text).toBe(
      `${toBaybayin('ba')}\t\t${toBaybayin('ka')}  ${toBaybayin('po')}`,
    )
  })
})

describe('helpers', () => {
  it('counts words and splits syllables per glyph', () => {
    expect(countWords('Pag-ibig')).toBe(1)
    expect(countWords('magandang umaga')).toBe(2)
    expect(countWords('The quick fox.')).toBe(3)
    expect(syllableBreakdown('bundok')).toEqual(['bu', 'n', 'do', 'k'])
    expect(syllableBreakdown('pag-ibig')).toEqual(['pa', 'g', 'i', 'bi', 'g'])
    expect(syllableBreakdown('ikaw')).toEqual(['i', 'ka', 'w'])
    expect(syllableBreakdown('magandang umaga')).toEqual(['ma', 'ga', 'n', 'da', 'ng', 'u', 'ma', 'ga'])
    expect(syllableBreakdown('quick')).toEqual(['qu', 'i', 'c', 'k'])
    expect(syllableBreakdown('zebra')).toEqual(['ze', 'b', 'ra'])
  })
})
