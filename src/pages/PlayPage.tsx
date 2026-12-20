import { useEffect, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { GameScreen } from '../components/play/GameScreen'
import { ResultsScreen } from '../components/play/ResultsScreen'
import { SetupScreen } from '../components/play/SetupScreen'
import { useGame } from '../hooks/useGame'
import { MODES, TIMER_KEYS, type GameConfig, type Mode, type TimerKey } from '../lib/gameConfig'

function parseInitial(params: URLSearchParams): Partial<GameConfig> | null {
  const modeParam = params.get('mode')
  const timerParam = params.get('timer')
  const mode = MODES.includes(modeParam as Mode) ? (modeParam as Mode) : undefined
  const timerKey = TIMER_KEYS.includes(timerParam as TimerKey) ? (timerParam as TimerKey) : undefined
  if (!mode && !timerKey) return null
  return { mode, timerKey }
}

export function PlayPage() {
  const [searchParams] = useSearchParams()
  const game = useGame()
  const queryInitial = useMemo(() => parseInitial(searchParams), [searchParams])
  const phase = game.phase

  // Each screen change (setup → game → results → setup) starts at the top of the page,
  // so the HUD and prompt are visible as soon as a round begins.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [phase])

  if (game.phase === 'playing' && game.config) {
    return <GameScreen game={game} />
  }

  if (game.phase === 'finished' && game.result) {
    return <ResultsScreen game={game} result={game.result} />
  }

  return <SetupScreen initial={game.config ?? queryInitial} onStart={game.start} />
}
