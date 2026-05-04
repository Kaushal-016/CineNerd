import { useState, useEffect } from 'react'
import { edenContext } from '../../Provider/eden'
import styles from './PuzzleCard.module.css'

function formatChallengeDate(date: Date | string) {
  return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }).toUpperCase()
}

export default function PuzzleCard() {
  const [challengeDate, setChallengeDate] = useState<string | null>(null)

  useEffect(() => {
    edenContext.daily.today.get({ query: {} }).then(({ data }) => {
      if (data && 'challengeDate' in data) {
        setChallengeDate(formatChallengeDate(data.challengeDate))
      }
    })
  }, [])

  return (
    <div className={styles.card}>
      <div className={styles.notch} />

      <div className={styles.header}>
        <div>
          <span className={styles.headerLabel}>CINENERD &middot; ADMIT ONE</span>
          <h3 className={styles.headerTitle}>Today's Mystery</h3>
        </div>
        {challengeDate && (
          <div className={styles.puzzleNumber}>
            <span className={styles.numberValue}>{challengeDate}</span>
          </div>
        )}
      </div>

      <div className={styles.imageArea}>
        <div className={styles.clueBadge}>CLUE 2 / 5</div>
        <div className={styles.dashedCircle} />
      </div>

      <div className={styles.steps}>
        <div className={`${styles.step} ${styles.stepUsed}`}>1</div>
        <div className={`${styles.step} ${styles.stepCurrent}`}>2</div>
        <div className={styles.step}><span className={styles.stepDot} /></div>
        <div className={styles.step}><span className={styles.stepDot} /></div>
        <div className={styles.step}><span className={styles.stepDot} /></div>
      </div>

      <div className={styles.inputArea}>
        <input
          type="text"
          placeholder="Type a movie title..."
          className={styles.input}
          readOnly
        />
        <button className={styles.inputBtn}>&#8617;</button>
      </div>

      <div className={styles.footer}>
        <span className={styles.guessCount}>
          Guess <strong>2</strong> of 5
        </span>
        <span className={styles.skipLink}>Skip clue &rarr;</span>
      </div>
    </div>
  )
}
