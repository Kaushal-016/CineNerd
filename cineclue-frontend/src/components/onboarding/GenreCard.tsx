import styles from './GenreCard.module.css'

type GenreCardProps = {
  genre: string
  letter: string
  selected: boolean
  onToggle: () => void
}

export default function GenreCard({ genre, letter, selected, onToggle }: GenreCardProps) {
  return (
    <button
      className={`${styles.card} ${selected ? styles.selected : ''}`}
      onClick={onToggle}
    >
      <span className={`${styles.badge} ${selected ? styles.badgeSelected : ''}`}>
        {letter}
      </span>
      <span className={styles.name}>{genre}</span>
      {selected && <span className={styles.check}>&#10003;</span>}
    </button>
  )
}
