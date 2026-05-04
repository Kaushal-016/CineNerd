import { useState } from 'react'
import { edenContext } from '../../Provider/eden'
import styles from './SearchMedia.module.css'

type MediaResult = {
  tmdbId: string
  type: 'movie' | 'show'
  title: string
  releaseYear: number
  posterUrl: string | null
  popularity: number
}

export default function SearchMedia() {
  const [query, setQuery] = useState('')
  const [type, setType] = useState<'movie' | 'show'>('movie')
  const [results, setResults] = useState<MediaResult[]>([])
  const [loading, setLoading] = useState(false)
  const [adding, setAdding] = useState<string | null>(null)
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null)

  const showMessage = (text: string, msgType: 'success' | 'error') => {
    setMessage({ text, type: msgType })
    setTimeout(() => setMessage(null), 4000)
  }

  const handleSearch = async () => {
    if (!query.trim()) return
    setLoading(true)
    const { data, error } = await edenContext.media.search.post({ query: query.trim(), type })
    setLoading(false)
    if (error) {
      showMessage('Search failed', 'error')
    } else {
      setResults(data as MediaResult[])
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
      <h1 className={styles.title}>Search Media</h1>
      <p className={styles.desc}>Search for a movie or show by name and add it.</p>

      {message && (
        <div className={`${styles.toast} ${styles[message.type]}`}>
          {message.text}
        </div>
      )}

      <div className={styles.controls}>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          placeholder="e.g. Inception, Breaking Bad..."
          className={styles.searchInput}
        />
        <select
          value={type}
          onChange={(e) => setType(e.target.value as 'movie' | 'show')}
          className={styles.select}
        >
          <option value="movie">Movie</option>
          <option value="show">TV Show</option>
        </select>
        <button onClick={handleSearch} disabled={loading} className={styles.btn}>
          {loading ? 'Searching...' : 'Search'}
        </button>
      </div>

      {results.length > 0 && (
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
                <span className={styles.year}>{item.releaseYear}</span>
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
      )}

      {!loading && results.length === 0 && query && (
        <p className={styles.empty}>No results. Try a different search.</p>
      )}
    </div>
  )
}
