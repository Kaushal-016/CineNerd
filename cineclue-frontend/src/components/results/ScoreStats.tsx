import styles from './ScoreStats.module.css'

type ScoreStatsProps = {
  score: number
  maxScore?: number
  streak: number
  rank: number
}

export default function ScoreStats({
  score,
  maxScore = 500,
  streak,
  rank,
}: ScoreStatsProps) {
  return (
    <div className={styles.grid}>
      <div className={styles.card}>
        <span className={styles.label}>SCORE</span>
        <span className={styles.value}>
          {score} <span className={styles.suffix}>/{maxScore}</span>
        </span>
      </div>
      <div className={styles.card}>
        <span className={styles.label}>STREAK</span>
        <span className={styles.value}>
          {streak} <span className={styles.suffix}>days</span>
        </span>
      </div>
      <div className={styles.card}>
        <span className={styles.label}>RANK</span>
        <span className={styles.value}>
          {rank} <span className={styles.suffix}>%</span>
        </span>
      </div>
    </div>
  )
}
