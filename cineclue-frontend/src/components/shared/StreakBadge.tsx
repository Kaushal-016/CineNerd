import styles from './StreakBadge.module.css'

type StreakBadgeProps = {
  days: number
}

export default function StreakBadge({ days }: StreakBadgeProps) {
  return (
    <div className={styles.badge}>
      <span className={styles.label}>STREAK</span>
      <span className={styles.value}>
        {days} days <span className={styles.fire}>&#x1F525;</span>
      </span>
    </div>
  )
}
