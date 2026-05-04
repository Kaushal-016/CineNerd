import { useEffect, useState } from 'react'
import Navbar from '../components/layout/Navbar'
import { edenContext } from '../Provider/eden'
import { useAuth } from '../Provider/useAuth'
import styles from './Leaderboard.module.css'

type DailyEntry = {
  rank: number
  username: string
  score: number
  hintsUsed: number
  timeTakenSecs: number | null
}

type AllTimeEntry = {
  rank: number
  username: string
  totalScore: number
  gamesPlayed: number
  gamesWon: number
  avgHintsUsed: number
}

type MyRank = {
  rank: number
  totalScore: number
  gamesPlayed: number
  gamesWon: number
  avgHintsUsed: number
}

type Tab = 'daily' | 'alltime'

function formatTime(secs: number | null) {
  if (secs === null) return '-'
  const m = Math.floor(secs / 60)
  const s = secs % 60
  return `${m}:${s.toString().padStart(2, '0')}`
}

export default function Leaderboard() {
  const { user } = useAuth()
  const [tab, setTab] = useState<Tab>('daily')
  const [dailyData, setDailyData] = useState<DailyEntry[]>([])
  const [allTimeData, setAllTimeData] = useState<AllTimeEntry[]>([])
  const [myRank, setMyRank] = useState<MyRank | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function fetchData() {
      setLoading(true)
      setError('')
      try {
        if (tab === 'daily') {
          const { data, error: err } = await edenContext.leaderboard.daily.get()
          if (err) {
            setError('No daily challenge today')
            setDailyData([])
          } else {
            setDailyData(data as DailyEntry[])
          }
        } else {
          const { data, error: err } = await edenContext.leaderboard.alltime.get({
            query: { page: 1 },
          })
          if (err) {
            setError('Failed to load leaderboard')
          } else {
            setAllTimeData(data as AllTimeEntry[])
          }
        }
      } catch {
        setError('Failed to load leaderboard')
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [tab])

  useEffect(() => {
    if (!user || user.isGuest) return

    async function fetchMyRank() {
      try {
        const { data } = await edenContext.leaderboard.me.get()
        if (data) setMyRank(data as MyRank)
      } catch {
        // no rank yet
      }
    }

    fetchMyRank()
  }, [user])

  return (
    <div className={styles.page}>
      <Navbar />
      <div className={styles.main}>
        <h1 className={styles.heading}>Leaderboard</h1>

        {myRank && (
          <div className={styles.myRank}>
            <span className={styles.myRankLabel}>Your Rank</span>
            <div className={styles.myRankStats}>
              <div className={styles.myRankItem}>
                <span className={styles.myRankValue}>#{myRank.rank}</span>
                <span className={styles.myRankKey}>Rank</span>
              </div>
              <div className={styles.myRankItem}>
                <span className={styles.myRankValue}>{myRank.totalScore}</span>
                <span className={styles.myRankKey}>Score</span>
              </div>
              <div className={styles.myRankItem}>
                <span className={styles.myRankValue}>{myRank.gamesWon}/{myRank.gamesPlayed}</span>
                <span className={styles.myRankKey}>W/L</span>
              </div>
              <div className={styles.myRankItem}>
                <span className={styles.myRankValue}>{myRank.avgHintsUsed}</span>
                <span className={styles.myRankKey}>Avg Clues</span>
              </div>
            </div>
          </div>
        )}

        <div className={styles.tabs}>
          <button
            className={`${styles.tab} ${tab === 'daily' ? styles.tabActive : ''}`}
            onClick={() => setTab('daily')}
          >
            Daily
          </button>
          <button
            className={`${styles.tab} ${tab === 'alltime' ? styles.tabActive : ''}`}
            onClick={() => setTab('alltime')}
          >
            All Time
          </button>
        </div>

        {loading ? (
          <p className={styles.loading}>Loading...</p>
        ) : error ? (
          <p className={styles.empty}>{error}</p>
        ) : tab === 'daily' ? (
          dailyData.length === 0 ? (
            <p className={styles.empty}>No one has completed today's challenge yet.</p>
          ) : (
            <div className={styles.table}>
              <div className={`${styles.row} ${styles.headerRow}`}>
                <span className={styles.colRank}>#</span>
                <span className={styles.colName}>Player</span>
                <span className={styles.colStat}>Score</span>
                <span className={styles.colStat}>Clues</span>
                <span className={styles.colStat}>Time</span>
              </div>
              {dailyData.map((entry) => (
                <div
                  key={entry.rank}
                  className={`${styles.row} ${user && entry.username === user.username ? styles.rowHighlight : ''}`}
                >
                  <span className={styles.colRank}>
                    {entry.rank <= 3 ? (
                      <span className={styles.medal}>
                        {entry.rank === 1 ? '1st' : entry.rank === 2 ? '2nd' : '3rd'}
                      </span>
                    ) : entry.rank}
                  </span>
                  <span className={styles.colName}>{entry.username}</span>
                  <span className={styles.colStat}>{entry.score}</span>
                  <span className={styles.colStat}>{entry.hintsUsed}/5</span>
                  <span className={styles.colStat}>{formatTime(entry.timeTakenSecs)}</span>
                </div>
              ))}
            </div>
          )
        ) : (
          allTimeData.length === 0 ? (
            <p className={styles.empty}>No leaderboard data yet.</p>
          ) : (
            <div className={styles.table}>
              <div className={`${styles.row} ${styles.headerRow}`}>
                <span className={styles.colRank}>#</span>
                <span className={styles.colName}>Player</span>
                <span className={styles.colStat}>Score</span>
                <span className={styles.colStat}>Won</span>
                <span className={styles.colStat}>Avg</span>
              </div>
              {allTimeData.map((entry) => (
                <div
                  key={entry.rank}
                  className={`${styles.row} ${user && entry.username === user.username ? styles.rowHighlight : ''}`}
                >
                  <span className={styles.colRank}>
                    {entry.rank <= 3 ? (
                      <span className={styles.medal}>
                        {entry.rank === 1 ? '1st' : entry.rank === 2 ? '2nd' : '3rd'}
                      </span>
                    ) : entry.rank}
                  </span>
                  <span className={styles.colName}>{entry.username}</span>
                  <span className={styles.colStat}>{entry.totalScore}</span>
                  <span className={styles.colStat}>{entry.gamesWon}</span>
                  <span className={styles.colStat}>{entry.avgHintsUsed}</span>
                </div>
              ))}
            </div>
          )
        )}
      </div>
    </div>
  )
}
