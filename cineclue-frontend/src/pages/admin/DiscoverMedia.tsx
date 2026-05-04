import { useState } from 'react'
import { edenContext } from '../../Provider/eden'
import styles from './DiscoverMedia.module.css'

type MediaResult = {
  tmdbId: string
  type: 'movie' | 'show'
  title: string
  releaseYear: number
  posterUrl: string | null
  popularity: number
}

const MOVIE_GENRES = [
  { id: 28, name: 'Action' }, { id: 12, name: 'Adventure' }, { id: 16, name: 'Animation' },
  { id: 35, name: 'Comedy' }, { id: 80, name: 'Crime' }, { id: 99, name: 'Documentary' },
  { id: 18, name: 'Drama' }, { id: 10751, name: 'Family' }, { id: 14, name: 'Fantasy' },
  { id: 36, name: 'History' }, { id: 27, name: 'Horror' }, { id: 10402, name: 'Music' },
  { id: 9648, name: 'Mystery' }, { id: 10749, name: 'Romance' }, { id: 878, name: 'Sci-Fi' },
  { id: 53, name: 'Thriller' }, { id: 10752, name: 'War' }, { id: 37, name: 'Western' },
]

const TV_GENRES = [
  { id: 10759, name: 'Action & Adventure' }, { id: 16, name: 'Animation' },
  { id: 35, name: 'Comedy' }, { id: 80, name: 'Crime' }, { id: 99, name: 'Documentary' },
  { id: 18, name: 'Drama' }, { id: 10751, name: 'Family' }, { id: 10762, name: 'Kids' },
  { id: 9648, name: 'Mystery' }, { id: 10763, name: 'News' }, { id: 10764, name: 'Reality' },
  { id: 10765, name: 'Sci-Fi & Fantasy' }, { id: 10766, name: 'Soap' },
  { id: 10768, name: 'War & Politics' }, { id: 37, name: 'Western' },
]

const COUNTRIES = [
  { code: 'US', name: 'USA' }, { code: 'IN', name: 'India' }, { code: 'KR', name: 'South Korea' },
  { code: 'JP', name: 'Japan' }, { code: 'GB', name: 'UK' }, { code: 'FR', name: 'France' },
  { code: 'DE', name: 'Germany' }, { code: 'ES', name: 'Spain' }, { code: 'IT', name: 'Italy' },
  { code: 'BR', name: 'Brazil' }, { code: 'CN', name: 'China' }, { code: 'TR', name: 'Turkey' },
]

export default function DiscoverMedia() {
  const [type, setType] = useState<'movie' | 'show'>('movie')
  const [genreId, setGenreId] = useState<number | undefined>()
  const [country, setCountry] = useState<string | undefined>()
  const [sortBy, setSortBy] = useState<'popularity.desc' | 'vote_average.desc' | 'primary_release_date.desc'>('popularity.desc')
  const [page, setPage] = useState(1)
  const [results, setResults] = useState<MediaResult[]>([])
  const [loading, setLoading] = useState(false)
  const [adding, setAdding] = useState<string | null>(null)
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null)

  const genres = type === 'movie' ? MOVIE_GENRES : TV_GENRES

  const showMessage = (text: string, msgType: 'success' | 'error') => {
    setMessage({ text, type: msgType })
    setTimeout(() => setMessage(null), 4000)
  }

  const handleDiscover = async (targetPage = page) => {
    setLoading(true)
    const { data, error } = await edenContext.media.discover.post({
      type,
      genreId,
      country,
      sortBy,
      page: targetPage,
    })
    setLoading(false)
    if (error) {
      showMessage('Discover failed', 'error')
    } else {
      setResults(data as MediaResult[])
      setPage(targetPage)
    }
  }

  const handleAdd = async (tmdbId: string, mediaType: 'movie' | 'show') => {
    setAdding(tmdbId)
    const { data, error } = await edenContext.media.add.post({ tmdbId, type: mediaType })
    setAdding(null)
    if (error) {
      showMessage(`${(error as any).value?.error ?? 'Failed to add'}`, 'error')
    } else {
      showMessage(`Added: ${(data as any).title ?? 'Media added'}`, 'success')
      setResults(prev => prev.filter(r => r.tmdbId !== tmdbId))
    }
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Discover Media</h1>
      <p className={styles.desc}>Browse by genre, country, and sort order.</p>

      {message && (
        <div className={`${styles.toast} ${styles[message.type]}`}>
          {message.text}
        </div>
      )}

      <div className={styles.filters}>
        <select
          value={type}
          onChange={(e) => { setType(e.target.value as 'movie' | 'show'); setGenreId(undefined) }}
          className={styles.select}
        >
          <option value="movie">Movie</option>
          <option value="show">TV Show</option>
        </select>

        <select
          value={genreId ?? ''}
          onChange={(e) => setGenreId(e.target.value ? Number(e.target.value) : undefined)}
          className={styles.select}
        >
          <option value="">All Genres</option>
          {genres.map(g => (
            <option key={g.id} value={g.id}>{g.name}</option>
          ))}
        </select>

        <select
          value={country ?? ''}
          onChange={(e) => setCountry(e.target.value || undefined)}
          className={styles.select}
        >
          <option value="">All Countries</option>
          {COUNTRIES.map(c => (
            <option key={c.code} value={c.code}>{c.name}</option>
          ))}
        </select>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
          className={styles.select}
        >
          <option value="popularity.desc">Most Popular</option>
          <option value="vote_average.desc">Highest Rated</option>
          <option value="primary_release_date.desc">Newest</option>
        </select>

        <button onClick={() => handleDiscover(1)} disabled={loading} className={styles.btn}>
          {loading ? 'Loading...' : 'Discover'}
        </button>
      </div>

      {results.length > 0 && (
        <>
          <div className={styles.results}>
            {results.map((item) => (
              <div key={item.tmdbId} className={styles.resultRow}>
                {item.posterUrl ? (
                  <img src={item.posterUrl} alt={item.title} className={styles.poster} />
                ) : (
                  <div className={styles.noPoster}>No image</div>
                )}
                <div className={styles.info}>
                  <span className={styles.resultTitle}>{item.title}</span>
                  <span className={styles.meta}>{item.releaseYear} &middot; Pop: {Math.round(item.popularity)}</span>
                </div>
                <button
                  onClick={() => handleAdd(item.tmdbId, item.type)}
                  disabled={adding === item.tmdbId}
                  className={styles.addBtn}
                >
                  {adding === item.tmdbId ? 'Adding...' : 'Add'}
                </button>
              </div>
            ))}
          </div>

          <div className={styles.pagination}>
            <button
              onClick={() => handleDiscover(page - 1)}
              disabled={page <= 1 || loading}
              className={styles.pageBtn}
            >
              Prev
            </button>
            <span className={styles.pageNum}>Page {page}</span>
            <button
              onClick={() => handleDiscover(page + 1)}
              disabled={loading}
              className={styles.pageBtn}
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  )
}
