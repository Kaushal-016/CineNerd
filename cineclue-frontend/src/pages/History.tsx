import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../Provider/useAuth'
import { edenContext } from '../Provider/eden'
import Navbar from '../components/layout/Navbar'
import Button from '../components/shared/Button'
import styles from './History.module.css'

type HistoryEntry = {
  sessionId: string
  status: string
  score: number
  hintsUsed: number
  isDaily: boolean
  startedAt: string
  completedAt: string | null
  mediaItem: {
    title: string
    type: string
    releaseYear: number
    posterUrl: string | null
  }
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

function computeStats(history: HistoryEntry[]) {
  const total = history.length
  const wins = history.filter((e) => e.status === 'won')
  const winCount = wins.length
  const winPct = total > 0 ? Math.round((winCount / total) * 100) : 0
  const avgClues =
    winCount > 0
      ? (wins.reduce((sum, e) => sum + e.hintsUsed, 0) / winCount).toFixed(1)
      : '-'

  // Current win streak (history is newest-first)
  let streak = 0
  for (const entry of history) {
    if (entry.status === 'won') streak++
    else break
  }

  return { total, winPct, avgClues, streak }
}

export default function History() {
  const { user } = useAuth()
  const isGuest = !user || user.isGuest

  const [history, setHistory] = useState<HistoryEntry[]>([])
  const [loading, setLoading] = useState(!isGuest)
  const [error, setError] = useState<string | null>(null)
  const stats = useMemo(() => computeStats(history), [history])

  useEffect(() => {
    if (isGuest) return

    async function fetchHistory() {
      try {
        const { data, error } = await edenContext.game.history.get()
        if (error) {
          setError('Failed to load history')
          return
        }
        setHistory(data as HistoryEntry[])
      } catch {
        setError('Failed to load history')
      } finally {
        setLoading(false)
      }
    }

    fetchHistory()
  }, [isGuest])

  // Guest gate
  if (isGuest) {
    return (
      <div className={styles.page}>
        <Navbar />
        <div className={styles.main}>
          <div className={styles.gate}>
            <h1 className={styles.gateTitle}>Sign up to view your history</h1>
            <p className={styles.gateText}>
              Create an account to track your games, scores, and winning streaks.
            </p>
            <Link to="/register">
              <Button size="lg">Sign Up</Button>
            </Link>
          </div>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className={styles.page}>
        <Navbar />
        <div className={styles.main}>
          <p className={styles.loading}>Loading history...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className={styles.page}>
        <Navbar />
        <div className={styles.main}>
          <p className={styles.error}>{error}</p>
        </div>
      </div>
    )
  }

  return (
    <div className={styles.page}>
      <Navbar />
      <div className={styles.main}>
        <div className={styles.headerRow}>
          <div>
            <h1 className={styles.heading}>Game History</h1>
            <p className={styles.subtitle}>
              {history.length} {history.length === 1 ? 'game' : 'games'} played
            </p>
          </div>
          <div className={styles.actions}>
            <Link to="/">
              <Button variant="secondary" size="sm">Home</Button>
            </Link>
            <Link to="/game">
              <Button size="sm">Play</Button>
            </Link>
          </div>
        </div>

        {history.length > 0 && (
          <div className={styles.statsGrid}>
            <div className={styles.statCard}>
              <span className={styles.statValue}>{stats.total}</span>
              <span className={styles.statLabel}>Played</span>
            </div>
            <div className={styles.statCard}>
              <span className={styles.statValue}>{stats.winPct}%</span>
              <span className={styles.statLabel}>Win Rate</span>
            </div>
            {stats.streak > 0 && (
              <div className={styles.statCard}>
                <span className={styles.statValue}>{stats.streak}</span>
                <span className={styles.statLabel}>Streak</span>
              </div>
            )}
            <div className={styles.statCard}>
              <span className={styles.statValue}>{stats.avgClues}</span>
              <span className={styles.statLabel}>Avg Clues</span>
            </div>
          </div>
        )}

        {history.length === 0 ? (
          <div className={styles.empty}>
            <h2 className={styles.emptyTitle}>No games yet</h2>
            <p className={styles.emptyText}>Play your first game and it will show up here.</p>
            <Link to="/game">
              <Button>Play Now</Button>
            </Link>
          </div>
        ) : (
          <div className={styles.list}>
            {history.map((entry) => (
              <div key={entry.sessionId} className={styles.card}>
                {entry.mediaItem.posterUrl ? (
                  <img
                    src={entry.mediaItem.posterUrl}
                    alt={entry.mediaItem.title}
                    className={styles.poster}
                  />
                ) : (
                  <div className={styles.posterFallback}>🎬</div>
                )}

                <div className={styles.info}>
                  <div className={styles.titleRow}>
                    <h3 className={styles.movieTitle}>{entry.mediaItem.title}</h3>
                    <span className={styles.year}>({entry.mediaItem.releaseYear})</span>
                    {entry.isDaily && <span className={styles.dailyTag}>Daily</span>}
                  </div>
                  <div className={styles.meta}>
                    <span>{entry.hintsUsed}/5 clues</span>
                    <span className={styles.dot} />
                    <span>{formatDate(entry.completedAt ?? entry.startedAt)}</span>
                  </div>
                </div>

                <div className={styles.result}>
                  <span
                    className={`${styles.badge} ${
                      entry.status === 'won'
                        ? styles.won
                        : entry.status === 'lost'
                          ? styles.lost
                          : styles.abandoned
                    }`}
                  >
                    {entry.status}
                  </span>
                  {entry.score > 0 && <span className={styles.score}>{entry.score}</span>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
