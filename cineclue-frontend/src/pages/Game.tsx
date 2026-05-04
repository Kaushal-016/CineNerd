import { useEffect, useState } from 'react'
import { Navigate, useSearchParams } from 'react-router-dom'
import Navbar from '../components/layout/Navbar'
import ClueImage from '../components/game/ClueImage'
import ClueSteps from '../components/game/ClueSteps'
import GuessInput from '../components/game/GuessInput'
import SkipButton from '../components/game/SkipButton'
import Timer from '../components/game/Timer'
import GameResult from '../components/game/GameResult'
import { useGame } from '../Provider/useGame'
import { useAuth } from '../Provider/useAuth'
import type { GuessResult } from '../Provider/GameContext'
import styles from './Game.module.css'

export default function Game() {
  const { session, startGame, getNextHint, submitGuess, resetSession } = useGame()
  const { user } = useAuth()
  const [searchParams] = useSearchParams()
  const mode = searchParams.get('mode')
  const isDaily = mode === 'daily'
  const genresParam = mode === 'genre' ? (searchParams.get('genres') ?? '') : ''
  const genres = genresParam ? genresParam.split(',').filter(Boolean) : undefined

  if (mode === 'genre' && (!user || user.isGuest)) {
    return <Navigate to="/play" replace />
  }
  const [feedback, setFeedback] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [finalResult, setFinalResult] = useState<GuessResult | null>(null)
  const [gameKey, setGameKey] = useState(0)

  useEffect(() => {
    resetSession()
    setFinalResult(null)
    setFeedback('')
    setError('')
    setLoading(true)
    startGame(isDaily, genres)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [isDaily, genresParam, gameKey])

  const handleGuess = async (guess: string) => {
    try {
      setError('')
      setFeedback('')
      const result = await submitGuess(guess)

      if (result.isCorrect) {
        setFeedback('CORRECT!')
        setFinalResult(result)
      } else if (result.status === 'lost') {
        setFinalResult(result)
      } else {
        setFeedback('INCORRECT title. Try again or skip for next hint')
        setTimeout(() => setFeedback(''), 3000)
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to submit guess')
    }
  }

  const handleSkip = async () => {
    try {
      setError('')
      await getNextHint()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to get next clue')
    }
  }

  const currentClueNumber = session ? session.hintsUsed : 1
  const guessCount = session ? session.guessCount + 1 : 1
  const activeHintText = session?.hints && session.hints.length > 0
    ? session.hints[session.hints.length - 1]
    : ''

  const gameOver = session?.status === 'won' || session?.status === 'lost'

  const handlePlayAgain = () => {
    setGameKey((k) => k + 1)
  }

  return (
    <div className={styles.page}>
      <Navbar />
      <main className={styles.main}>
        <div className={styles.card}>
          <div className={styles.notch} />

          <div className={styles.header}>
            <div>
              <span className={styles.headerLabel}>CINENERD &middot; ADMIT ONE</span>
              <h3 className={styles.headerTitle}>
                {isDaily ? "Today's Mystery" : mode === 'genre' ? 'Genre Challenge' : 'Random Challenge'}
              </h3>
            </div>
            {session && (
              <div className={styles.headerRight}>
                <div className={styles.potentialScore}>
                  <span className={styles.scoreLabel}>SCORE</span>
                  <span className={styles.scoreValue}>{session.potentialScore} pts</span>
                </div>
                {session.isDaily && (
                  <Timer
                    startedAt={session.startedAt}
                    isRunning={session.status === 'in_progress'}
                  />
                )}
              </div>
            )}
          </div>

          {loading ? (
            <div className={styles.loading}>Loading puzzle...</div>
          ) : error && !session ? (
            <div className={styles.error}>{error}</div>
          ) : gameOver ? (
            <GameResult
              won={session?.status === 'won'}
              score={finalResult?.score ?? session?.potentialScore ?? 0}
              hintsUsed={session?.hintsUsed ?? 0}
              guessCount={session?.guessCount ?? 0}
              correctAnswer={finalResult?.correctAnswer ?? null}
              posterUrl={finalResult?.posterUrl ?? null}
              onPlayAgain={handlePlayAgain}
            />
          ) : (
            <>
              <ClueImage
                currentClue={currentClueNumber}
                text={activeHintText}
              />

              <div className={styles.spacer} />
              <ClueSteps currentClue={currentClueNumber} />
              <div className={styles.spacer} />

              <GuessInput
                onSubmit={handleGuess}
                currentGuess={guessCount}
                disabled={!session || session.status !== 'in_progress'}
                feedback={feedback}
              />

              {error && <div className={styles.guessError}>{error}</div>}

              <div className={styles.footer}>
                <div />
                <SkipButton
                  onClick={handleSkip}
                  disabled={!session || session.status !== 'in_progress' || currentClueNumber >= 5}
                />
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  )
}
