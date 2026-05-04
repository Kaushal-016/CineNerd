import styles from './LiveBanner.module.css'

export default function LiveBanner() {
  return (
    <div className={styles.banner}>
      <div className={styles.avatars}>
        <span className={`${styles.avatar} ${styles.a1}`} />
        <span className={`${styles.avatar} ${styles.a2}`} />
        <span className={`${styles.avatar} ${styles.a3}`} />
      </div>
      <div className={styles.content}>
        <span className={styles.count}>
          <strong>4,812</strong> solving now
        </span>
        <span className={styles.avg}>avg in 3.2 clues</span>
      </div>
    </div>
  )
}
