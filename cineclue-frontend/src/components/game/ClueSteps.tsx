import styles from './ClueSteps.module.css'

type ClueStepsProps = {
  currentClue: number
  totalClues?: number
}

export default function ClueSteps({ currentClue, totalClues = 5 }: ClueStepsProps) {
  return (
    <div className={styles.steps}>
      {Array.from({ length: totalClues }, (_, i) => {
        const step = i + 1
        const isUsed = step < currentClue
        const isCurrent = step === currentClue

        return (
          <div
            key={step}
            className={`${styles.step} ${isUsed ? styles.used : ''} ${isCurrent ? styles.current : ''}`}
          >
            {isUsed || isCurrent ? (
              step
            ) : (
              <span className={styles.dot} />
            )}
          </div>
        )
      })}
    </div>
  )
}
