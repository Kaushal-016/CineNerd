import { Link } from 'react-router-dom'
import Button from '../shared/Button'
import styles from './GameResult.module.css'

type GameResultProps = {
  won: boolean
  score: number
  hintsUsed: number
  guessCount: number
  correctAnswer: string | null
  posterUrl: string | null
  onPlayAgain: () => void
}

export default function GameResult({
  won,
  score,
  hintsUsed,
  guessCount,
  correctAnswer,
  posterUrl,
  onPlayAgain,
}: GameResultProps) {
  return (
    <div className={styles.wrapper}>
      {posterUrl && (
        <div className={styles.posterWrapper}>
          <img src={posterUrl} alt={correctAnswer ?? 'Movie poster'} className={styles.poster} />
        </div>
      )}

      <div className={styles.icon}>{won ? '\u2713' : '\u2717'}</div>
      <h3 className={styles.title}>
        {won ? 'Nice work!' : 'Better luck next time'}
      </h3>

      {correctAnswer && (
        <p className={styles.movieTitle}>{correctAnswer}</p>
      )}

      <p className={styles.subtitle}>
        {won
          ? `You guessed it in ${guessCount} ${guessCount === 1 ? 'try' : 'tries'} using ${hintsUsed} ${hintsUsed === 1 ? 'clue' : 'clues'}.`
          : `The answer was "${correctAnswer}".`}
      </p>

      <div className={styles.stats}>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>SCORE</span>
          <span className={styles.statValue}>{score}</span>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>CLUES</span>
          <span className={styles.statValue}>{hintsUsed}</span>
        </div>
        <div className={styles.statCard}>
          <span className={styles.statLabel}>GUESSES</span>
          <span className={styles.statValue}>{guessCount}</span>
        </div>
      </div>

      <div className={styles.actions}>
        <Button variant="primary" size="md" onClick={onPlayAgain}>Play again</Button>
        <Link to="/" className={styles.homeLink}>Home</Link>
      </div>
    </div>
  )
}
