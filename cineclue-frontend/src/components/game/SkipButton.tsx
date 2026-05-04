import styles from './SkipButton.module.css'

type SkipButtonProps = {
  onClick: () => void
  disabled?: boolean
}

export default function SkipButton({ onClick, disabled = false }: SkipButtonProps) {
  return (
    <button className={styles.skip} onClick={onClick} disabled={disabled}>
      Skip clue &rarr;
    </button>
  )
}
