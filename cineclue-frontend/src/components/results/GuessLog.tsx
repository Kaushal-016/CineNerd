import styles from './GuessLog.module.css'

type GuessEntry = {
  number: number
  title: string
  correct: boolean
  clueLabel: string
  clueContent?: string
  points?: number
}

type GuessLogProps = {
  cluesUsed: number
  guesses: GuessEntry[]
}

export default function GuessLog({ cluesUsed, guesses }: GuessLogProps) {
  return (
    <div className={styles.wrapper}>
      <div className={styles.success}>
        <span className={styles.checkIcon}>&#10003;</span>
        <div>
          <h3 className={styles.successTitle}>Got it on Clue {cluesUsed}!</h3>
          <p className={styles.successSub}>
            Fewer clues = higher score. Can you beat this?
          </p>
        </div>
      </div>

      <span className={styles.label}>YOUR GUESS LOG</span>

      <div className={styles.entries}>
        {guesses.map((guess) => (
          <div
            key={guess.number}
            className={`${styles.entry} ${guess.correct ? styles.correct : ''}`}
          >
            <div className={styles.entryRow}>
              <div className={styles.entryLeft}>
                <span
                  className={`${styles.badge} ${guess.correct ? styles.badgeCorrect : ''}`}
                >
                  {guess.number}
                </span>
                <span className={guess.correct ? styles.iconCheck : styles.iconX}>
                  {guess.correct ? '\u2713' : '\u2717'}
                </span>
                <span className={styles.movieTitle}>{guess.title}</span>
              </div>
              <div className={styles.entryRight}>
                <span className={styles.clueLabel}>{guess.clueLabel}</span>
                {guess.points != null && (
                  <span className={styles.points}>+{guess.points} pts</span>
                )}
              </div>
            </div>
            {guess.clueContent && (
              <p className={styles.clueContent}>{guess.clueContent}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

function ordinal(n: number): string {
  const suffixes = ['th', 'st', 'nd', 'rd']
  const v = n % 100
  return n + (suffixes[(v - 20) % 10] || suffixes[v] || suffixes[0])
}
