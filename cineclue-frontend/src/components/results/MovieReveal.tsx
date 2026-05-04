import styles from './MovieReveal.module.css'

type MovieRevealProps = {
  title: string
  director?: string
  year: number
  posterUrl?: string | null
}

export default function MovieReveal({ title, director, year, posterUrl }: MovieRevealProps) {
  return (
    <div className={styles.reveal}>
      <div className={styles.imageFrame}>
        {posterUrl ? (
          <img src={posterUrl} alt={title} className={styles.poster} />
        ) : (
          <div className={styles.image} />
        )}
        <div className={styles.info}>
          <h2 className={styles.title}>{title}</h2>
          <span className={styles.meta}>
            {director ? `${director.toUpperCase()} \u00B7 ` : ''}{year}
          </span>
        </div>
      </div>
    </div>
  )
}
