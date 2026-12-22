import { describe, expect, it } from 'vitest'
import {
  BB,
  acceptedChars,
  countWords,
  decodeBaybayin,
  encodeBaybayin,
  gradeTransition,
  hasUnsupportedLetters,
  isCorrectAnswer,
  normalizeAnswer,
  sanitizeTyped,
  syllableBreakdown,
  toBaybayin,
} from './baybayin'

const V = BB.VIRAMA
const KI = BB.VOWEL_I
const KU = BB.VOWEL_U

describe('toBaybayin', () => {
  it('writes basic syllables with the inherent a', () => {
    expect(toBaybayin('ba')).toBe(BB.BA)
    expect(toBaybayin('ka')).toBe(BB.KA)
    expect(toBaybayin('nga')).toBe(BB.NGA)
  })

  it('places kudlit above for e/i and below for o/u', () => {
    expect(toBaybayin('bi')).toBe(BB.BA + KI)
    expect(toBaybayin('be')).toBe(BB.BA + KI)
    expect(toBaybayin('bu')).toBe(BB.BA + KU)
    expect(toBaybayin('bo')).toBe(BB.BA + KU)
    expect(toBaybayin('sulat')).toBe(BB.SA + KU + BB.LA + BB.TA + V)
  })

  it('cancels the vowel of final consonants with the krus-kudlit', () => {
    expect(toBaybayin('b')).toBe(BB.BA + V)
    expect(toBaybayin('bundok')).toBe(BB.BA + KU + BB.NA + V + BB.DA + KU + BB.KA + V)
    expect(toBaybayin('kambing')).toBe(BB.KA + BB.MA + V + BB.BA + KI + BB.NGA + V)
  })

  it('uses independent vowels at the start of a syllable', () => {
    expect(toBaybayin('ikaw')).toBe(BB.I + BB.KA + BB.WA + V)
    expect(toBaybayin('tao')).toBe(BB.TA + BB.U)
    expect(toBaybayin('oo')).toBe(BB.U + BB.U)
    expect(toBaybayin('paaralan')).toBe(BB.PA + BB.A + BB.RA + BB.LA + BB.NA + V)
  })

  it('treats ng as a single glyph', () => {
    expect(toBaybayin('ngayon')).toBe(BB.NGA + BB.YA + KU + BB.NA + V)
    expect(toBaybayin('tanghali')).toBe(BB.TA + BB.NGA + V + BB.HA + BB.LA + KI)
  })

  it('uses the dedicated RA glyph for r and keeps d distinct', () => {
    expect(toBaybayin('ra')).toBe(BB.RA)
    expect(toBaybayin('re')).toBe(BB.RA + KI)
    expect(toBaybayin('ri')).toBe(BB.RA + KI)
    expect(toBaybayin('ro')).toBe(BB.RA + KU)
    expect(toBaybayin('ru')).toBe(BB.RA + KU)
    expect(toBaybayin('r')).toBe(BB.RA + V)
    expect(toBaybayin('araw')).toBe(BB.A + BB.RA + BB.WA + V)
    expect(toBaybayin('adaw')).toBe(BB.A + BB.DA + BB.WA + V)
    expect(toBaybayin('araw')).not.toBe(toBaybayin('adaw'))
  })

  it('keeps hyphenated word parts separate', () => {
    expect(toBaybayin('pag-ibig')).toBe(BB.PA + BB.GA + V + BB.I + BB.BA + KI + BB.GA + V)
    expect(toBaybayin('nag-aaral')).toBe(BB.NA + BB.GA + V + BB.A + BB.A + BB.RA + BB.LA + V)
  })

  it('separates words with spaces and strips punctuation', () => {
    expect(toBaybayin('Masaya ako ngayon.')).toBe(
      [toBaybayin('masaya'), toBaybayin('ako'), toBaybayin('ngayon')].join(' '),
    )
  })

  it('reports unsupported letters instead of dropping them silently', () => {
    const result = encodeBaybayin('Vicente at Jose')
    expect(result.unsupported).toEqual(expect.arrayContaining(['v', 'c', 'j']))
    expect(result.text).not.toMatch(/[a-z]/i)
    expect(hasUnsupportedLetters('Vicente')).toBe(true)
    expect(hasUnsupportedLetters('magandang umaga')).toBe(false)
  })
})

describe('decodeBaybayin', () => {
  it('reads basic syllables with the inherent a', () => {
    expect(decodeBaybayin('ᜐᜎᜋᜆ᜔').text).toBe('salamat')
    expect(decodeBaybayin('ᜋᜄᜈ᜔ᜇᜅ᜔ ᜂᜋᜄ').text).toBe('magandang umaga')
    expect(decodeBaybayin(toBaybayin('araw')).text).toBe('araw')
  })

  it('reads kudlit marks as i and u and cancels vowels with either kudlit form', () => {
    expect(decodeBaybayin(`${BB.BA}${BB.VOWEL_I}`).text).toBe('bi')
    expect(decodeBaybayin(`${BB.BA}${BB.VOWEL_U}`).text).toBe('bu')
    expect(decodeBaybayin(`${BB.RA}${BB.VOWEL_I}${BB.LA}${BB.VOWEL_U}`).text).toBe('rilu')
    expect(decodeBaybayin(`${BB.BA}${BB.VIRAMA}`).text).toBe('b')
    expect(decodeBaybayin(`${BB.BA}${BB.PAMUDPOD}`).text).toBe('b')
    expect(decodeBaybayin(`${BB.RA}${BB.PAMUDPOD}`).text).toBe('r')
    expect(decodeBaybayin(`${BB.RA}${BB.VIRAMA}`).text).toBe('r')
  })

  it('reads independent vowels and the ng glyph', () => {
    expect(decodeBaybayin(toBaybayin('ikaw')).text).toBe('ikaw')
    expect(decodeBaybayin(toBaybayin('ngiti')).text).toBe('ngiti')
    expect(decodeBaybayin(toBaybayin('tanghali')).text).toBe('tanghali')
    expect(decodeBaybayin(`${BB.I} ${BB.U}`).text).toBe('i u')
    expect(decodeBaybayin(`${BB.NGA}${V}`).text).toBe('ng')
  })

  it('reads back words, phrases and paragraphs using the i and u forms', () => {
    expect(decodeBaybayin(toBaybayin('kumusta ka')).text).toBe('kumusta ka')
    expect(decodeBaybayin(toBaybayin('isang magandang umaga')).text).toBe('isang magandang umaga')
    expect(decodeBaybayin(toBaybayin('salamat')).text).toBe('salamat')
    // e/i and o/u share glyphs, so the reading returns i and u.
    expect(decodeBaybayin(toBaybayin('bundok')).text).toBe('bunduk')
    expect(decodeBaybayin(toBaybayin('pag-ibig')).text).toBe('pagibig')
  })

  it('keeps spaces, line breaks and non-Baybayin punctuation', () => {
    const paragraph = `${toBaybayin('salamat')} ${toBaybayin('mabuhay')}\n${toBaybayin('kumusta ka')}`
    expect(decodeBaybayin(paragraph).text).toBe('salamat mabuhay\nkumusta ka')
    expect(decodeBaybayin(`“${toBaybayin('salamat')}!”`).text).toBe('“salamat!”')
    expect(decodeBaybayin(`${BB.PERIOD} ${BB.COMMA}`).text).toBe('. ,')
    expect(decodeBaybayin('plain latin text').text).toBe('plain latin text')
  })

  it('reports stray marks and counts only decoded Baybayin glyphs', () => {
    const result = decodeBaybayin(`${BB.VOWEL_I}${toBaybayin('salamat')}${BB.VIRAMA}`)
    expect(result.text).toBe('salamat')
    expect(result.skipped).toEqual([BB.VOWEL_I, BB.VIRAMA])
    expect(result.glyphs).toBe(4)
    expect(decodeBaybayin('').glyphs).toBe(0)
    expect(decodeBaybayin('  hello ').glyphs).toBe(0)
  })
})

describe('answer checking', () => {
  it('accepts interchangeable e/i and o/u readings', () => {
    expect(isCorrectAnswer('bibi', 'bebe')).toBe(true)
    expect(isCorrectAnswer('bebe', 'bibi')).toBe(true)
    expect(isCorrectAnswer('bobo', 'bubu')).toBe(true)
    expect(isCorrectAnswer('buko', 'buko')).toBe(true)
  })

  it('grades d and r strictly while ignoring case and punctuation', () => {
    expect(isCorrectAnswer('araw', 'araw')).toBe(true)
    expect(isCorrectAnswer('adaw', 'araw')).toBe(false)
    expect(isCorrectAnswer('araw', 'adaw')).toBe(false)
    expect(isCorrectAnswer('TUBIG!', 'tubig')).toBe(true)
    expect(isCorrectAnswer('pag-ibig', 'pagibig')).toBe(true)
    expect(isCorrectAnswer('pagibig', 'pag-ibig')).toBe(true)
  })

  it('rejects wrong letters and wrong spacing', () => {
    expect(isCorrectAnswer('tuvig', 'tubig')).toBe(false)
    expect(isCorrectAnswer('tubi', 'tubig')).toBe(false)
    expect(isCorrectAnswer('ma hal', 'mahal')).toBe(false)
  })

  it('builds accepted sets per normalized position', () => {
    expect(acceptedChars('bebe')).toEqual(['b', 'ei', 'b', 'ei'])
    expect(acceptedChars('araw')).toEqual(['a', 'r', 'a', 'w'])
    expect(normalizeAnswer('  Magandang   UMAGA, po! ')).toBe('magandang umaga po')
    expect(sanitizeTyped('Ma-Hal! 7Kita')).toBe('mahal kita')
  })
})

describe('gradeTransition', () => {
  const accepted = acceptedChars('tubig') // t | o,u | b | e,i | g

  it('counts clean keystrokes while appending correct characters', () => {
    expect(gradeTransition(accepted, '', 't')).toEqual({ value: 't', tally: { clean: 1, errors: 0 } })
    expect(gradeTransition(accepted, 't', 'tu')).toEqual({ value: 'tu', tally: { clean: 1, errors: 0 } })
    expect(gradeTransition(accepted, 'tub', 'tubi')).toEqual({ value: 'tubi', tally: { clean: 1, errors: 0 } })
    expect(gradeTransition(accepted, 'tubig', 'tubig')).toEqual({ value: 'tubig', tally: { clean: 0, errors: 0 } })
  })

  it('accepts alternative vowel readings as clean', () => {
    expect(gradeTransition(accepted, 't', 'to')).toEqual({ value: 'to', tally: { clean: 1, errors: 0 } })
    expect(gradeTransition(accepted, 'tub', 'tube')).toEqual({ value: 'tube', tally: { clean: 1, errors: 0 } })
  })

  it('counts typing d for an expected r as an error', () => {
    const rAccepted = acceptedChars('araw')
    expect(gradeTransition(rAccepted, 'a', 'ar')).toEqual({ value: 'ar', tally: { clean: 1, errors: 0 } })
    expect(gradeTransition(rAccepted, 'a', 'ad')).toEqual({ value: 'ad', tally: { clean: 0, errors: 1 } })
  })

  it('treats replacing a character as a deletion plus an insertion', () => {
    expect(gradeTransition(accepted, 'tubo', 'tube')).toEqual({ value: 'tube', tally: { clean: 1, errors: 1 } })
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

describe('helpers', () => {
  it('counts words and splits syllables per glyph', () => {
    expect(countWords('Pag-ibig')).toBe(1)
    expect(countWords('magandang umaga')).toBe(2)
    expect(syllableBreakdown('bundok')).toEqual(['bu', 'n', 'do', 'k'])
    expect(syllableBreakdown('pag-ibig')).toEqual(['pa', 'g', 'i', 'bi', 'g'])
    expect(syllableBreakdown('ikaw')).toEqual(['i', 'ka', 'w'])
    expect(syllableBreakdown('magandang umaga')).toEqual(['ma', 'ga', 'n', 'da', 'ng', 'u', 'ma', 'ga'])
  })
})
