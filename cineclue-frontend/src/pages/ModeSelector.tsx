import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Navbar from '../components/layout/Navbar'
import GenrePicker from '../components/onboarding/GenrePicker'
import Button from '../components/shared/Button'
import { useAuth } from '../Provider/useAuth'
import styles from './ModeSelector.module.css'

type Step = 'select' | 'genre'

export default function ModeSelector() {
  const [step, setStep] = useState<Step>('select')
  const [selectedGenres, setSelectedGenres] = useState<string[]>([])
  const { user } = useAuth()
  const navigate = useNavigate()

  const isGuest = !user || user.isGuest

  const handleToggle = (genre: string) => {
    setSelectedGenres(prev =>
      prev.includes(genre)
        ? prev.filter(g => g !== genre)
        : prev.length < 3 ? [...prev, genre] : prev
    )
  }

  const handlePlayGenre = () => {
    if (selectedGenres.length === 0) return
    navigate(`/game?mode=genre&genres=${selectedGenres.join(',')}`)
  }

  if (step === 'genre') {
    return (
      <div className={styles.page}>
        <Navbar />
        <main className={styles.main}>
          <GenrePicker
            selectedGenres={selectedGenres}
            onToggle={handleToggle}
            maxSelections={3}
          />
          <div className={styles.genreActions}>
            <button className={styles.back} onClick={() => setStep('select')}>
              &larr; Back
            </button>
            <Button
              variant="primary"
              size="lg"
              onClick={handlePlayGenre}
              disabled={selectedGenres.length === 0}
            >
              {selectedGenres.length > 0
                ? `Play (${selectedGenres.length} genre${selectedGenres.length > 1 ? 's' : ''})`
                : 'Pick a genre'}
            </Button>
          </div>
        </main>
      </div>
    )
  }

  return (
    <div className={styles.page}>
      <Navbar />
      <main className={styles.main}>
        <div className={styles.header}>
          <h1 className={styles.heading}>Choose your game</h1>
          <p className={styles.subtitle}>Pick a mode and start guessing.</p>
        </div>

        <div className={styles.modes}>
          <Link to="/game?mode=daily" className={styles.modeCard}>
            <span className={styles.modeIcon}>&#9733;</span>
            <h2 className={styles.modeTitle}>Daily Challenge</h2>
            <p className={styles.modeDesc}>
              One puzzle for everyone. Same film, resets at midnight.
            </p>
            <span className={styles.modeTag}>All players</span>
          </Link>

          <Link to="/game?mode=random" className={styles.modeCard}>
            <span className={styles.modeIcon}>&#9654;</span>
            <h2 className={styles.modeTitle}>Random</h2>
            <p className={styles.modeDesc}>
              A random film you haven't seen yet. Play as many as you like.
            </p>
            <span className={styles.modeTag}>All players</span>
          </Link>

          <button
            className={`${styles.modeCard} ${isGuest ? styles.modeCardLocked : ''}`}
            onClick={() => !isGuest && setStep('genre')}
            disabled={isGuest}
          >
            <span className={styles.modeIcon}>&#9776;</span>
            <h2 className={styles.modeTitle}>Genre Pick</h2>
            <p className={styles.modeDesc}>
              Choose up to 3 genres. Get a random film drawn from within them.
            </p>
            {isGuest ? (
              <span className={`${styles.modeTag} ${styles.modeTagLocked}`}>
                Register to unlock
              </span>
            ) : (
              <span className={styles.modeTag}>Members only</span>
            )}
          </button>
        </div>
      </main>
    </div>
  )
}
