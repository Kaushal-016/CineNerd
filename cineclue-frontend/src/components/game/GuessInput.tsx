import { useState, useEffect, useRef } from 'react'
import { edenContext } from '../../Provider/eden'
import styles from './GuessInput.module.css'

type Suggestion = {
  id: string
  title: string
  releaseYear: number
}

type GuessInputProps = {
  onSubmit: (guess: string) => void
  disabled?: boolean
  currentGuess: number
  totalGuesses?: number
  feedback?: string
}

export default function GuessInput({
  onSubmit,
  disabled = false,
  currentGuess,
  totalGuesses = 5,
  feedback
}: GuessInputProps) {
  const [value, setValue] = useState('')
  const [suggestions, setSuggestions] = useState<Suggestion[]>([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const wrapperRef = useRef<HTMLDivElement>(null)
  const abortRef = useRef<AbortController | null>(null)

  useEffect(() => {
    if (value.trim().length < 2) {
      setSuggestions([])
      setShowSuggestions(false)
      return
    }

    const timeout = setTimeout(async () => {
      abortRef.current?.abort()
      const controller = new AbortController()
      abortRef.current = controller

      try {
        const { data } = await edenContext.media.suggest.get({
          query: { query: value.trim() },
          fetch: { signal: controller.signal },
        })
        if (data && Array.isArray(data)) {
          setSuggestions(data as Suggestion[])
          setShowSuggestions(true)
          setActiveIndex(-1)
        }
      } catch {
        // aborted or failed — ignore
      }
    }, 300)

    return () => clearTimeout(timeout)
  }, [value])

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setShowSuggestions(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const selectSuggestion = (title: string) => {
    setValue(title)
    setShowSuggestions(false)
    setSuggestions([])
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!showSuggestions || suggestions.length === 0) return

    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIndex((i) => (i < suggestions.length - 1 ? i + 1 : 0))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex((i) => (i > 0 ? i - 1 : suggestions.length - 1))
    } else if (e.key === 'Enter' && activeIndex >= 0) {
      e.preventDefault()
      selectSuggestion(suggestions[activeIndex].title)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (value.trim() && !disabled) {
      setShowSuggestions(false)
      onSubmit(value.trim())
      setValue('')
    }
  }

  return (
    <div className={styles.wrapper} ref={wrapperRef}>

      {feedback && (
        <div className={`${styles.feedback} ${feedback.includes('CORRECT') ? styles.correct : styles.wrong}`}>
          {feedback}
        </div>
      )}
      <form className={styles.inputArea} onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Type a movie title..."
          className={styles.input}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
          disabled={disabled}
        />
        <button type="submit" className={styles.submitBtn} disabled={disabled}>
          &#8617;
        </button>

        {showSuggestions && suggestions.length > 0 && (
          <ul className={styles.suggestions}>
            {suggestions.map((s, i) => (
              <li
                key={s.id}
                className={`${styles.suggestionItem} ${i === activeIndex ? styles.suggestionActive : ''}`}
                onMouseDown={() => selectSuggestion(s.title)}
              >
                <span className={styles.suggestionTitle}>{s.title}</span>
                <span className={styles.suggestionYear}>{s.releaseYear}</span>
              </li>
            ))}
          </ul>
        )}
      </form>
      <div className={styles.counter}>
        Guess <strong>{currentGuess}</strong> of {totalGuesses}
      </div>
    </div>
  )
}
