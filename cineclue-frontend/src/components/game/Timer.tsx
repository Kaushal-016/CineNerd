import { useState, useEffect } from 'react'
import styles from './Timer.module.css'

type TimerProps = {
  startedAt: string
  isRunning: boolean
}

const BONUS_DURATION = 120

export default function Timer({ startedAt, isRunning }: TimerProps) {
  const [elapsed, setElapsed] = useState(0)

  useEffect(() => {
    if (!isRunning) return

    const start = new Date(startedAt).getTime()

    const update = () => {
      setElapsed(Math.floor((Date.now() - start) / 1000))
    }

    update()
    const interval = setInterval(update, 1000)
    return () => clearInterval(interval)
  }, [startedAt, isRunning])

  const remaining = Math.max(0, BONUS_DURATION - elapsed)
  const minutes = Math.floor(remaining / 60)
  const seconds = remaining % 60
  const bonusExpired = remaining === 0

  return (
    <div className={styles.wrapper}>
      <div className={`${styles.timer} ${bonusExpired ? styles.expired : ''}`}>
        <span className={styles.label}>BONUS</span>
        <span className={styles.time}>
          {minutes}:{seconds.toString().padStart(2, '0')}
        </span>
      </div>
      <span className={styles.hint}>
        {bonusExpired
          ? 'No time bonus, but you can still guess!'
          : 'Solve faster for bonus points'}
      </span>
    </div>
  )
}
