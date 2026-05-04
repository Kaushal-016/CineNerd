import GenreCard from './GenreCard'
import styles from './GenrePicker.module.css'

const genres = [
  'Action', 'Adventure', 'Animation', 'Comedy', 'Crime',
  'Documentary', 'Drama', 'Fantasy', 'Horror', 'Indie',
  'Mystery', 'Romance', 'Sci-Fi', 'Thriller', 'War', 'Western',
]

type GenrePickerProps = {
  selectedGenres: string[]
  onToggle: (genre: string) => void
  maxSelections?: number
}

export default function GenrePicker({
  selectedGenres,
  onToggle,
  maxSelections = 3,
}: GenrePickerProps) {
  return (
    <div className={styles.wrapper}>
      <h2 className={styles.heading}>What do you usually watch?</h2>
      <p className={styles.subtitle}>
        Pick up to {maxSelections}. Your game will pull a random film from within these genres.
      </p>

      <div className={styles.grid}>
        {genres.map((genre) => (
          <GenreCard
            key={genre}
            genre={genre}
            letter={genre[0]}
            selected={selectedGenres.includes(genre)}
            onToggle={() => onToggle(genre)}
          />
        ))}
      </div>
    </div>
  )
}
