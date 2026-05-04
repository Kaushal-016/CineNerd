import { useEffect, useState } from 'react'
import { edenContext } from '../../Provider/eden'
import styles from './Dashboard.module.css'

type MediaItem = {
  id: string
  title: string
  type: string
  releaseYear: number
  posterUrl: string | null
  genres: string[]
}

export default function Dashboard() {
  const [seedType, setSeedType] = useState<'movie' | 'show'>('movie')
  const [seedCount, setSeedCount] = useState(5)
  const [seedPage, setSeedPage] = useState(1)
  const [loading, setLoading] = useState<string | null>(null)
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null)

  const [allMedia, setAllMedia] = useState<MediaItem[]>([])
  const [mediaSearch, setMediaSearch] = useState('')
  const [selectedMedia, setSelectedMedia] = useState<MediaItem | null>(null)
  const [mediaLoading, setMediaLoading] = useState(false)

  const showMessage = (text: string, type: 'success' | 'error') => {
    setMessage({ text, type })
    setTimeout(() => setMessage(null), 4000)
  }

  useEffect(() => {
    async function fetchMedia() {
      setMediaLoading(true)
      try {
        const { data } = await edenContext.media.all.get()
        if (data) setAllMedia(data as MediaItem[])
      } catch {
        showMessage('Failed to load media list', 'error')
      } finally {
        setMediaLoading(false)
      }
    }
    fetchMedia()
  }, [])

  const filteredMedia = mediaSearch.length >= 2
    ? allMedia.filter(m =>
        m.title.toLowerCase().includes(mediaSearch.toLowerCase())
      )
    : allMedia

  const handleSeed = async () => {
    setLoading('seed')
    const { data, error } = await edenContext.media.seed.post({ type: seedType, count: seedCount, page: seedPage })
    setLoading(null)
    if (error) {
      showMessage(`Seed failed: ${(error as any).value?.error ?? 'Unknown error'}`, 'error')
    } else {
      showMessage(`Seeded ${data.seeded} items, skipped ${data.skipped}`, 'success')
    }
  }

  const handleSetDaily = async () => {
    setLoading('daily')
    const { data, error } = await edenContext.daily.set.post({
      gameType: 'cineclue',
      mediaItemId: selectedMedia?.id,
    })
    setLoading(null)
    if (error) {
      showMessage(`${(error as any).value?.error ?? 'Failed to set daily'}`, 'error')
    } else {
      showMessage(`Daily set: ${data.mediaItem.title} (${data.mediaItem.releaseYear})`, 'success')
      setSelectedMedia(null)
    }
  }

  return (
    <div className={styles.dashboard}>
      <h1 className={styles.title}>Dashboard</h1>

      {message && (
        <div className={`${styles.toast} ${styles[message.type]}`}>
          {message.text}
        </div>
      )}

      <div className={styles.cards}>
        <div className={styles.card}>
          <h2 className={styles.cardTitle}>Seed Media</h2>
          <p className={styles.cardDesc}>Fetch movies/shows from TMDB and generate hints via Gemini.</p>
          <div className={styles.controls}>
            <select
              value={seedType}
              onChange={(e) => setSeedType(e.target.value as 'movie' | 'show')}
              className={styles.select}
            >
              <option value="movie">Movies</option>
              <option value="show">Shows</option>
            </select>
            <input
              type="number"
              min={1}
              max={20}
              value={seedCount}
              onChange={(e) => setSeedCount(Number(e.target.value))}
              className={styles.input}
              placeholder="Count"
            />
            <input
              type="number"
              min={1}
              max={500}
              value={seedPage}
              onChange={(e) => setSeedPage(Number(e.target.value))}
              className={styles.input}
              placeholder="Page"
            />
            <button
              onClick={handleSeed}
              disabled={loading === 'seed'}
              className={styles.btn}
            >
              {loading === 'seed' ? 'Seeding...' : 'Seed'}
            </button>
          </div>
        </div>

        <div className={styles.card}>
          <h2 className={styles.cardTitle}>Daily Challenge</h2>
          <p className={styles.cardDesc}>Choose a movie or leave empty for random pick.</p>

          {selectedMedia && (
            <div className={styles.selectedMedia}>
              <span className={styles.selectedTitle}>
                {selectedMedia.title} ({selectedMedia.releaseYear})
              </span>
              <button
                className={styles.clearBtn}
                onClick={() => setSelectedMedia(null)}
              >
                Clear
              </button>
            </div>
          )}

          <input
            type="text"
            value={mediaSearch}
            onChange={(e) => setMediaSearch(e.target.value)}
            placeholder="Search movies in database..."
            className={styles.searchInput}
          />

          {!mediaLoading && filteredMedia.length > 0 && !selectedMedia && (
            <div className={styles.mediaList}>
              {filteredMedia.slice(0, 20).map((m) => (
                <div
                  key={m.id}
                  className={styles.mediaItem}
                  onClick={() => {
                    setSelectedMedia(m)
                    setMediaSearch('')
                  }}
                >
                  <span className={styles.mediaTitle}>{m.title}</span>
                  <span className={styles.mediaMeta}>
                    {m.releaseYear} &middot; {m.type}
                  </span>
                </div>
              ))}
              {filteredMedia.length > 20 && (
                <p className={styles.moreHint}>
                  {filteredMedia.length - 20} more — refine your search
                </p>
              )}
            </div>
          )}

          {mediaLoading && <p className={styles.loadingText}>Loading media...</p>}

          <button
            onClick={handleSetDaily}
            disabled={loading === 'daily'}
            className={styles.btn}
            style={{ marginTop: 16 }}
          >
            {loading === 'daily'
              ? 'Setting...'
              : selectedMedia
                ? `Set "${selectedMedia.title}" as Daily`
                : 'Set Random Daily'}
          </button>
        </div>
      </div>
    </div>
  )
}
