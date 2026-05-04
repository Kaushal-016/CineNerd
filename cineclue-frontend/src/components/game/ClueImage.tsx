import styles from './ClueImage.module.css'

type ClueImageProps = {
  currentClue: number
  totalClues?: number
  text?: string
}

export default function ClueImage({ currentClue, totalClues = 5, text }: ClueImageProps) {

  return (
    <div className={styles.frame}>
      <div className={styles.clueBadge}>
        CLUE {currentClue} / {totalClues}
      </div>

      <div className={styles.contentArea}>
        {text ? (
          <p className={styles.hintText}> {text}</p>
        ):(<div className={styles.dashedCircle} />)}
        
      </div>
    </div>
  )
}
