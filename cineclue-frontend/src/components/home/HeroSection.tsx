import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import Button from '../shared/Button'
import { edenContext } from '../../Provider/eden'
import styles from './HeroSection.module.css'

function getTimeUntilMidnight() {
  const now = new Date()
  const midnight = new Date()
  midnight.setHours(24, 0, 0, 0)
  const diff = midnight.getTime() - now.getTime()
  const hours = Math.floor(diff / (1000 * 60 * 60))
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
  return `${hours}h ${minutes}m`
}

function formatChallengeDate(date: Date | string) {
  return new Date(date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }).toUpperCase()
}

export default function HeroSection() {
  const [challengeDate, setChallengeDate] = useState<string | null>(null)
  const [resetIn, setResetIn] = useState(getTimeUntilMidnight())

  useEffect(() => {
    edenContext.daily.today.get({ query: {} }).then(({ data }) => {
      if (data && 'challengeDate' in data) {
        setChallengeDate(formatChallengeDate(data.challengeDate))
      }
    })
  }, [])

  useEffect(() => {
    const interval = setInterval(() => setResetIn(getTimeUntilMidnight()), 60_000)
    return () => clearInterval(interval)
  }, [])

  return (
    <section className={styles.hero}>
      <div className={styles.badge}>
        <span className={styles.dots}>
          <span className={styles.dot} />
          <span className={styles.dot} />
          <span className={styles.dot} />
        </span>
        DAILY FILM PUZZLE{challengeDate ? ` · ${challengeDate}` : ''}
      </div>

      <h1 className={styles.heading}>
        Name the film{'\n'}before the{'\n'}
        <em className={styles.accent}>credits roll.</em>
      </h1>

      <p className={styles.description}>
        Five clues. Each one easier than the last. Score higher by guessing
        earlier — a fresh mystery every day at midnight.
      </p>

      <div className={styles.ctas}>
        <Link to="/play">
          <Button variant="primary" size="lg" icon={<span>&#9654;</span>}>
            Play now
          </Button>
        </Link>
        <Link to="/game?mode=daily">
          <Button variant="secondary" size="lg">
            Daily challenge
          </Button>
        </Link>
      </div>

      <div className={styles.stats}>
        <span className={styles.stat}>
          <span className={styles.resetIcon}>&#8635;</span> Resets in <strong>{resetIn}</strong>
        </span>
      </div>
    </section>
  )
}
