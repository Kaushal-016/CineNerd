import { Link } from 'react-router-dom'
import styles from './Footer.module.css'

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <span className={styles.copy}>CineNerd {new Date().getFullYear()}</span>
        <div className={styles.links}>
          <Link to="/privacy" className={styles.link}>Privacy Policy</Link>
          <Link to="/terms" className={styles.link}>Terms &amp; Conditions</Link>
        </div>
      </div>
    </footer>
  )
}
