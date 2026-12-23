import { useEffect, useRef, useState } from 'react'
import { BANK_BY_LANGUAGE, type BankItem } from '../data/bank'
import { gradeTransition, isCorrectAnswer } from '../lib/baybayin'
import { NO_TIMER_LIVES, type GameConfig } from '../lib/gameConfig'
import { saveAttempt, type Attempt, type AttemptFlags } from '../lib/records'
import { makeId, round1, round2, shuffle } from '../lib/utils'

export type GamePhase = 'idle' | 'playing' | 'finished'
export type Feedback = 'none' | 'correct' | 'wrong' | 'reveal'
export type FinishReason = 'time' | 'lives'

export interface GameResult extends AttemptFlags {
  attempt: Attempt
  reason: FinishReason
  config: GameConfig
}

interface Stats {
  clean: number
  total: number
  solvedItems: number
  solvedWords: number
  lives: number
}

const FRESH_STATS: Stats = { clean: 0, total: 0, solvedItems: 0, solvedWords: 0, lives: NO_TIMER_LIVES }
const CORRECT_DELAY_MS = 550
const REVEAL_DELAY_MS = 1600
const WRONG_SHAKE_MS = 380

export function useGame() {
  const [phase, setPhase] = useState<GamePhase>('idle')
  const [config, setConfig] = useState<GameConfig | null>(null)
  const [item, setItem] = useState<BankItem | null>(null)
  const [input, setInput] = useState('')
  const [feedback, setFeedback] = useState<Feedback>('none')
  const [lives, setLives] = useState(NO_TIMER_LIVES)
  const [solvedItems, setSolvedItems] = useState(0)
  const [solvedWords, setSolvedWords] = useState(0)
  const [now, setNow] = useState(0)
  const [startedAt, setStartedAt] = useState(0)
  const [deadlineAt, setDeadlineAt] = useState<number | null>(null)
  const [result, setResult] = useState<GameResult | null>(null)

  const queueRef = useRef<BankItem[]>([])
  const lastItemIdRef = useRef<string | null>(null)
  const startedAtRef = useRef(0)
  const deadlineRef = useRef<number | null>(null)
  const statsRef = useRef<Stats>({ ...FRESH_STATS })
  const finishedRef = useRef(false)
  const phaseRef = useRef<GamePhase>('idle')
  const configRef = useRef<GameConfig | null>(null)
  const timeoutRef = useRef<number | null>(null)

  function clearPending() {
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current)
      timeoutRef.current = null
    }
  }

  function schedule(fn: () => void, ms: number) {
    clearPending()
    timeoutRef.current = window.setTimeout(() => {
      timeoutRef.current = null
      if (!finishedRef.current && phaseRef.current === 'playing') fn()
    }, ms)
  }

  function drawNext(): BankItem {
    const cfg = configRef.current
    if (!cfg) throw new Error('Cannot draw an item without a game config')
    if (queueRef.current.length === 0) {
      let fresh = shuffle(BANK_BY_LANGUAGE[cfg.language][cfg.mode])
      if (fresh.length > 1 && fresh[0].id === lastItemIdRef.current) {
        fresh = [...fresh.slice(1), fresh[0]]
      }
      queueRef.current = fresh
    }
    const next = queueRef.current.shift() as BankItem
    lastItemIdRef.current = next.id
    return next
  }

  function advance() {
    setItem(drawNext())
    setInput('')
    setFeedback('none')
  }

  function start(nextConfig: GameConfig) {
    clearPending()
    configRef.current = nextConfig
    setConfig(nextConfig)
    queueRef.current = []
    lastItemIdRef.current = null
    const started = performance.now()
    const deadline = nextConfig.durationSec != null ? started + nextConfig.durationSec * 1000 : null
    startedAtRef.current = started
    deadlineRef.current = deadline
    statsRef.current = { ...FRESH_STATS }
    finishedRef.current = false
    phaseRef.current = 'playing'
    setStartedAt(started)
    setDeadlineAt(deadline)
    setLives(NO_TIMER_LIVES)
    setSolvedItems(0)
    setSolvedWords(0)
    setInput('')
    setFeedback('none')
    setResult(null)
    setNow(started)
    setItem(drawNext())
    setPhase('playing')
  }

  function finish(reason: FinishReason) {
    if (finishedRef.current) return
    const cfg = configRef.current
    if (!cfg) return
    finishedRef.current = true
    clearPending()
    const end = performance.now()
    const rawElapsed = Math.max(0, (end - startedAtRef.current) / 1000)
    const elapsedSec = cfg.durationSec != null ? Math.min(rawElapsed, cfg.durationSec) : rawElapsed
    const stats = statsRef.current
    const accuracy = stats.total > 0 ? round1((stats.clean / stats.total) * 100) : 0
    const wps = elapsedSec > 0.05 ? round2(stats.solvedWords / elapsedSec) : 0
    const attempt: Attempt = {
      id: makeId(),
      date: Date.now(),
      language: cfg.language,
      mode: cfg.mode,
      timerKey: cfg.timerKey,
      durationSec: cfg.durationSec,
      elapsedSec: round1(elapsedSec),
      accuracy,
      wps,
      solvedItems: stats.solvedItems,
      solvedWords: stats.solvedWords,
      cleanKeystrokes: stats.clean,
      totalKeystrokes: stats.total,
      errors: stats.total - stats.clean,
      livesLeft: cfg.durationSec === null ? Math.max(0, stats.lives) : null,
    }
    const flags: AttemptFlags = saveAttempt(attempt)
    phaseRef.current = 'finished'
    setResult({ attempt, reason, config: cfg, ...flags })
    setInput('')
    setFeedback('none')
    setNow(end)
    setPhase('finished')
  }

  function quit() {
    clearPending()
    finishedRef.current = true
    phaseRef.current = 'idle'
    setPhase('idle')
    setItem(null)
    setInput('')
    setFeedback('none')
    setResult(null)
  }

  function handleChange(raw: string) {
    if (phaseRef.current !== 'playing' || !item) return
    if (feedback !== 'none') return
    const { value, tally } = gradeTransition(item.accepted, input, raw)
    statsRef.current.clean += tally.clean
    statsRef.current.total += tally.clean + tally.errors
    setInput(value)
  }

  function submit() {
    if (phaseRef.current !== 'playing' || !item || !config) return
    if (feedback !== 'none') return
    if (input.trim().length === 0) return
    if (isCorrectAnswer(input, item.normalized)) {
      statsRef.current.solvedItems += 1
      statsRef.current.solvedWords += item.words
      setSolvedItems(statsRef.current.solvedItems)
      setSolvedWords(statsRef.current.solvedWords)
      setFeedback('correct')
      schedule(advance, CORRECT_DELAY_MS)
      return
    }
    if (config.durationSec === null) {
      statsRef.current.lives = Math.max(0, statsRef.current.lives - 1)
      setLives(statsRef.current.lives)
      setFeedback('reveal')
      const remainingLives = statsRef.current.lives
      schedule(() => {
        if (remainingLives <= 0) finish('lives')
        else advance()
      }, REVEAL_DELAY_MS)
    } else {
      setFeedback('wrong')
      setInput('')
      schedule(() => setFeedback('none'), WRONG_SHAKE_MS)
    }
  }

  // Ticking clock while a round is being played.
  useEffect(() => {
    if (phase !== 'playing') return
    const id = window.setInterval(() => setNow(performance.now()), 100)
    return () => window.clearInterval(id)
  }, [phase])

  // End the round as soon as the deadline is reached.
  useEffect(() => {
    if (phase !== 'playing' || config?.durationSec == null || deadlineRef.current === null) return
    if (now >= deadlineRef.current) finish('time')
  })

  // Clear any pending timeout when the hook unmounts.
  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) window.clearTimeout(timeoutRef.current)
    }
  }, [])

  const elapsedSec = phase === 'playing' ? Math.max(0, (now - startedAt) / 1000) : 0
  const liveWps = elapsedSec > 0.2 ? round2(solvedWords / elapsedSec) : 0
  let remainingMs: number | null = null
  if (phase === 'playing' && config?.durationSec != null && deadlineAt !== null) {
    remainingMs = Math.max(0, deadlineAt - now)
  }

  return {
    phase,
    config,
    item,
    input,
    feedback,
    lives,
    solvedItems,
    solvedWords,
    elapsedSec,
    liveWps,
    remainingMs,
    result,
    start,
    quit,
    handleChange,
    submit,
  }
}

export type GameController = ReturnType<typeof useGame>
