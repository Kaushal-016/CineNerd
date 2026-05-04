import { useState, useEffect } from 'react'
import { edenContext } from '../../Provider/eden'
import styles from './PendingHints.module.css'

type PendingHint = {
  hintId: string
  hintNumber: number
  content: string
  mediaItem: string
  releaseYear: number
}

export default function PendingHints() {
  const [hints, setHints] = useState<PendingHint[]>([])
  const [loading, setLoading] = useState(true)
  const [approving, setApproving] = useState<string | null>(null)

  const fetchHints = async () => {
    setLoading(true)
    const { data, error } = await edenContext.media.hints.pending.get()
    if (!error && data) {
      setHints(data as PendingHint[])
    }
    setLoading(false)
  }

  useEffect(() => { fetchHints() }, [])

  const handleApprove = async (hintId: string) => {
    setApproving(hintId)
    await edenContext.media.hints[hintId].approve.patch()
    setHints(prev => prev.filter(h => h.hintId !== hintId))
    setApproving(null)
  }

  const handleApproveAll = async (mediaItem: string) => {
    const mediaHints = hints.filter(h => h.mediaItem === mediaItem)
    if (mediaHints.length === 0) return

    // find the mediaItemId from backend by approving all via the first hint's media
    // We need to use the approve-all endpoint which requires mediaItemId
    // For now, approve each individually
    setApproving(`all-${mediaItem}`)
    for (const hint of mediaHints) {
      await edenContext.media.hints[hint.hintId].approve.patch()
    }
    setHints(prev => prev.filter(h => h.mediaItem !== mediaItem))
    setApproving(null)
  }

  // Group hints by media item
  const grouped = hints.reduce<Record<string, PendingHint[]>>((acc, hint) => {
    const key = `${hint.mediaItem} (${hint.releaseYear})`
    if (!acc[key]) acc[key] = []
    acc[key].push(hint)
    return acc
  }, {})

  if (loading) {
    return <div className={styles.page}><p className={styles.empty}>Loading...</p></div>
  }

  return (
    <div className={styles.page}>
      <h1 className={styles.title}>Pending Hints</h1>
      <p className={styles.count}>{hints.length} hint{hints.length !== 1 ? 's' : ''} awaiting review</p>

      {hints.length === 0 ? (
        <p className={styles.empty}>All caught up! No pending hints.</p>
      ) : (
        <div className={styles.groups}>
          {Object.entries(grouped).map(([movie, movieHints]) => (
            <div key={movie} className={styles.group}>
              <div className={styles.groupHeader}>
                <h2 className={styles.movieTitle}>{movie}</h2>
                <button
                  onClick={() => handleApproveAll(movieHints[0].mediaItem)}
                  disabled={approving === `all-${movieHints[0].mediaItem}`}
                  className={styles.approveAllBtn}
                >
                  {approving === `all-${movieHints[0].mediaItem}` ? 'Approving...' : 'Approve All'}
                </button>
              </div>
              <div className={styles.hintList}>
                {movieHints
                  .sort((a, b) => a.hintNumber - b.hintNumber)
                  .map(hint => (
                    <div key={hint.hintId} className={styles.hint}>
                      <span className={styles.hintNum}>#{hint.hintNumber}</span>
                      <p className={styles.hintContent}>{hint.content}</p>
                      <button
                        onClick={() => handleApprove(hint.hintId)}
                        disabled={approving === hint.hintId}
                        className={styles.approveBtn}
                      >
                        {approving === hint.hintId ? '...' : 'Approve'}
                      </button>
                    </div>
                  ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
