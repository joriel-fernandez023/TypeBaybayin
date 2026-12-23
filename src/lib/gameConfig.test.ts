import { describe, expect, it } from 'vitest'
import { formatClock, formatDurationLabel, formatPercent, round1, round2, shuffle } from './utils'
import {
  CUSTOM_DEFAULT_SEC,
  CUSTOM_MAX_SEC,
  CUSTOM_MIN_SEC,
  LANGUAGES,
  LANGUAGE_META,
  MODES,
  MODE_META,
  NO_TIMER_LIVES,
  TIMER_KEYS,
  TIMER_META,
  modeMeta,
  timerLabel,
} from './gameConfig'

describe('game config', () => {
  it('defines the four modes, two languages and five time limits', () => {
    expect(LANGUAGES).toEqual(['tagalog', 'english'])
    expect(LANGUAGE_META.tagalog.label).toBe('Tagalog')
    expect(LANGUAGE_META.english.label).toBe('English')
    expect(MODES).toEqual(['words', 'phrases', 'sentences', 'paragraphs'])
    expect(TIMER_KEYS).toEqual(['30s', '1m', '2m30s', 'custom', 'noTimer'])
    expect(TIMER_META.map((timer) => timer.key)).toEqual([...TIMER_KEYS])
    expect(TIMER_META.map((timer) => timer.label)).toEqual([
      '30 secs',
      '1 min',
      '2 min & 30 secs',
      'Custom time',
      'No timer',
    ])
    expect(MODE_META.words.label).toBe('Per Words')
    expect(MODE_META.phrases.label).toBe('Per Phrases')
    expect(MODE_META.sentences.label).toBe('Per Sentences')
    expect(MODE_META.paragraphs.label).toBe('Per Paragraphs')
  })

  it('provides language-specific mode copy for both Tagalog and English', () => {
    for (const language of LANGUAGES) {
      for (const mode of MODES) {
        const meta = modeMeta(language, mode)
        expect(meta.label).toBe(MODE_META[mode].label)
        expect(meta.blurb.length).toBeGreaterThan(0)
        expect(meta.sampleLatin.length).toBeGreaterThan(0)
        expect(meta.sampleGlyph.length).toBeGreaterThan(0)
        expect(meta.blurb.toLowerCase().includes(language === 'tagalog' ? 'tagalog' : 'english')).toBe(true)
      }
    }
    expect(modeMeta('english', 'words').blurb).not.toBe(modeMeta('tagalog', 'words').blurb)
  })

  it('labels records consistently for built-in and custom timers', () => {
    expect(timerLabel('30s', 30)).toBe('30 secs')
    expect(timerLabel('1m', 60)).toBe('1 min')
    expect(timerLabel('2m30s', 150)).toBe('2 min & 30 secs')
    expect(timerLabel('noTimer', null)).toBe('No timer')
    expect(timerLabel('custom', 45)).toBe('Custom · 45s')
    expect(timerLabel('custom', 90)).toBe('Custom · 1m 30s')
    expect(timerLabel('custom', 120)).toBe('Custom · 2m')
    expect(timerLabel('custom', null)).toBe(`Custom · 1m 30s`)
  })

  it('keeps limits in a sensible range', () => {
    expect(NO_TIMER_LIVES).toBe(5)
    expect(CUSTOM_MIN_SEC).toBeLessThan(CUSTOM_DEFAULT_SEC)
    expect(CUSTOM_MAX_SEC).toBeGreaterThanOrEqual(600)
  })
})

describe('formatting helpers', () => {
  it('formats clocks and durations', () => {
    expect(formatClock(0)).toBe('0:00')
    expect(formatClock(29.2)).toBe('0:30')
    expect(formatClock(150)).toBe('2:30')
    expect(formatDurationLabel(30)).toBe('30s')
    expect(formatDurationLabel(90)).toBe('1m 30s')
    expect(formatDurationLabel(120)).toBe('2m')
    expect(formatPercent(93.456)).toBe('93.5%')
    expect(round1(12.34)).toBe(12.3)
    expect(round2(1.236)).toBe(1.24)
  })

  it('shuffles without losing items', () => {
    const source = [1, 2, 3, 4, 5, 6]
    const shuffled = shuffle(source, () => 0.42)
    expect(shuffled).toHaveLength(source.length)
    expect([...shuffled].sort()).toEqual(source)
    expect(source).toEqual([1, 2, 3, 4, 5, 6])
  })
})
