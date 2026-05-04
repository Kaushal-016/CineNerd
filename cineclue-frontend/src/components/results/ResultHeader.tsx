import styles from './ResultHeader.module.css'

export default function ResultHeader() {
  return (
    <header className={styles.header}>
      <div className={styles.left}>
        <span className={styles.label}>HOW TO PLAY</span>
        <h1 className={styles.heading}>
          Five clues. One film.{'\n'}
          <em className={styles.accent}>Can you guess it?</em>
        </h1>
      </div>
      <p className={styles.description}>
        Each clue reveals more about the mystery film. Guess on Clue 1 for 500
        pts, Clue 2 for 400, and so on. A new puzzle drops every day at
        midnight.
      </p>
    </header>
  )
}
