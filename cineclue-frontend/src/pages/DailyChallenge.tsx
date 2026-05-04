import { useState, useEffect } from 'react'
import { edenContext } from '../Provider/eden'
import ResultHeader from '../components/results/ResultHeader'
import MovieReveal from '../components/results/MovieReveal'
import GuessLog from '../components/results/GuessLog'
import ScoreStats from '../components/results/ScoreStats'
import ShareCard from '../components/results/ShareCard'
import NextPuzzleTimer from '../components/results/NextPuzzleTimer'
import styles from './DailyChallenge.module.css'

const DEMO_MEDIA_ID = 'ef343fe0-8b89-4b93-88d3-65543f29062f'

const SCORE_PER_CLUE: Record<number, number> = {
  1: 500,
  2: 400,
  3: 300,
  4: 200,
  5: 100,
}

// Simulate: wrong guesses on clue 1 & 2, correct on clue 3
const DEMO_CORRECT_CLUE = 3
const DEMO_WRONG_GUESSES = ['The Godfather', 'Goodfellas']

type HintData = { hintNumber: number; content: string }
type DemoData = {
  title: string
  releaseYear: number
  genres: string[]
  posterUrl: string | null
  hints: HintData[]
}

export default function DailyChallenge() {
  const [demo, setDemo] = useState<DemoData | null>(null)

  useEffect(() => {
    edenContext.media.demo[DEMO_MEDIA_ID].get().then(({ data }) => {
      if (data && 'title' in data) {
        setDemo(data as DemoData)
      }
    })
  }, [])

  if (!demo) return null

  const score = SCORE_PER_CLUE[DEMO_CORRECT_CLUE] ?? 0

  const guesses = demo.hints.slice(0, DEMO_CORRECT_CLUE).map((hint, i) => {
    const isCorrect = i === DEMO_CORRECT_CLUE - 1
    return {
      number: i + 1,
      title: isCorrect ? demo.title : DEMO_WRONG_GUESSES[i] ?? '???',
      correct: isCorrect,
      clueLabel: `Clue ${hint.hintNumber}`,
      clueContent: hint.content,
      points: isCorrect ? score : undefined,
    }
  })

  const results: ('wrong' | 'correct' | 'unused')[] = demo.hints.map((_, i) => {
    if (i < DEMO_CORRECT_CLUE - 1) return 'wrong'
    if (i === DEMO_CORRECT_CLUE - 1) return 'correct'
    return 'unused'
  })

  return (
    <div className={styles.page}>
      <ResultHeader />

      <div className={styles.content}>
        <div className={styles.left}>
          <MovieReveal
            title={demo.title}
            year={demo.releaseYear}
            posterUrl={demo.posterUrl}
          />
        </div>

        <div className={styles.right}>
          <GuessLog cluesUsed={DEMO_CORRECT_CLUE} guesses={guesses} />
          <ScoreStats score={score} streak={7} rank={22} />
          <ShareCard
            puzzleNumber={142}
            date="04 / 26"
            cluesUsed={DEMO_CORRECT_CLUE}
            results={results}
          />
          <NextPuzzleTimer />
        </div>
      </div>
    </div>
  )
}
