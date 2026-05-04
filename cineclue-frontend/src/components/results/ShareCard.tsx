import styles from './ShareCard.module.css'

type ShareCardProps = {
  puzzleNumber: number
  date: string
  cluesUsed: number
  results: ('wrong' | 'correct' | 'unused')[]
}

export default function ShareCard({ puzzleNumber, date, cluesUsed, results }: ShareCardProps) {
  const resultColors: Record<string, string> = {
    wrong: styles.squareWrong,
    correct: styles.squareCorrect,
    unused: styles.squareUnused,
  }

  const handleCopy = () => {
    const squares = results
      .map((r) => (r === 'wrong' ? '\u2B1B' : r === 'correct' ? '\uD83D\uDFE7' : '\u2B1C'))
      .join('')
    const text = `CINENERD \u00B7 #${puzzleNumber} \u00B7 ${date}\nSolved in ${cluesUsed}\n${squares}`
    navigator.clipboard.writeText(text)
  }

  return (
    <div className={styles.card}>
      <div className={styles.content}>
        <span className={styles.label}>
          CINENERD &middot; #{puzzleNumber} &middot; {date}
        </span>
        <h4 className={styles.title}>Solved in {cluesUsed}</h4>
        <div className={styles.squares}>
          {results.map((result, i) => (
            <span key={i} className={`${styles.square} ${resultColors[result]}`} />
          ))}
        </div>
      </div>
      <button className={styles.copyBtn} onClick={handleCopy}>
        <span className={styles.copyIcon}>&#128203;</span> Copy result
      </button>
    </div>
  )
}
