import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import logoImg from '../../assets/logo.png'
import Button from '../shared/Button'
import { useAuth } from '../../Provider/useAuth'
import styles from './Navbar.module.css'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)

  const handleLogout = () => {
    logout()
    setMenuOpen(false)
    navigate('/')
  }

  const closeMenu = () => setMenuOpen(false)

  return (
    <nav className={styles.navbar}>
      <Link to="/" className={styles.logoLink}>
        <div className={styles.logoWrap}>
          <img src={logoImg} alt="CineNerd" className={styles.logoImg} />
          <span className={styles.logoText}>CineNerd</span>
        </div>
      </Link>

      <div className={styles.desktopLinks}>
        <Link to="/game?mode=daily" className={styles.dailyLink}>Daily Challenge</Link>
        <Link to="/history" className={styles.navLink}>Archive</Link>
        <Link to="/leaderboard" className={styles.navLink}>Leaderboard</Link>
        {user ? (
          <div className={styles.profile}>
            <span className={styles.username}>{user.username}</span>
            <button className={styles.logoutBtn} onClick={handleLogout}>
              Logout
            </button>
          </div>
        ) : (
          <Link to="/login">
            <Button variant="secondary" size="sm">Sign in</Button>
          </Link>
        )}
      </div>

      <button
        className={`${styles.burger} ${menuOpen ? styles.burgerOpen : ''}`}
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label="Toggle menu"
      >
        <span />
        <span />
        <span />
      </button>

      {menuOpen && <div className={styles.overlay} onClick={closeMenu} />}

      <div className={`${styles.mobileMenu} ${menuOpen ? styles.mobileMenuOpen : ''}`}>
        <Link to="/game?mode=daily" className={styles.mobileLink} onClick={closeMenu}>Daily Challenge</Link>
        <Link to="/history" className={styles.mobileLink} onClick={closeMenu}>Archive</Link>
        <Link to="/leaderboard" className={styles.mobileLink} onClick={closeMenu}>Leaderboard</Link>
        <div className={styles.mobileDivider} />
        {user ? (
          <>
            <span className={styles.mobileUser}>{user.username}</span>
            <button className={styles.mobileLogout} onClick={handleLogout}>Logout</button>
          </>
        ) : (
          <Link to="/login" className={styles.mobileLink} onClick={closeMenu}>Sign in</Link>
        )}
      </div>
    </nav>
  )
}
