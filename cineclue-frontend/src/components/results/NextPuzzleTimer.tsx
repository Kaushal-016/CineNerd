import { useEffect, useState } from 'react'
import styles from './NextPuzzleTimer.module.css'

function getSecondsUntilMidnight(): number {
  const now = new Date()
  const midnight = new Date(now)
  midnight.setHours(24, 0, 0, 0)
  return Math.floor((midnight.getTime() - now.getTime()) / 1000)
}

function formatTime(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600)
  const m = Math.floor((totalSeconds % 3600) / 60)
  const s = totalSeconds % 60
  return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':')
}

export default function NextPuzzleTimer() {
  const [seconds, setSeconds] = useState(getSecondsUntilMidnight)

  useEffect(() => {
    const interval = setInterval(() => {
      setSeconds(getSecondsUntilMidnight())
    }, 1000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className={styles.wrapper}>
      <span className={styles.label}>Next puzzle drops in</span>
      <span className={styles.timer}>{formatTime(seconds)}</span>
    </div>
  )
}
