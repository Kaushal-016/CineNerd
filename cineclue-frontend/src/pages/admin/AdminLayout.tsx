import { NavLink, Outlet, Navigate } from 'react-router-dom'
import { useAuth } from '../../Provider/useAuth'
import styles from './AdminLayout.module.css'

export default function AdminLayout() {
  const { user } = useAuth()

  if (!user || !user.isAdmin) {
    return <Navigate to="/" replace />
  }

  return (
    <div className={styles.layout}>
      <aside className={styles.sidebar}>
        <div className={styles.brand}>CineNerd Admin</div>
        <nav className={styles.nav}>
          <NavLink
            to="/admin"
            end
            className={({ isActive }) => isActive ? `${styles.link} ${styles.active}` : styles.link}
          >
            Dashboard
          </NavLink>
          <NavLink
            to="/admin/search"
            className={({ isActive }) => isActive ? `${styles.link} ${styles.active}` : styles.link}
          >
            Search
          </NavLink>
          <NavLink
            to="/admin/discover"
            className={({ isActive }) => isActive ? `${styles.link} ${styles.active}` : styles.link}
          >
            Discover
          </NavLink>
          <NavLink
            to="/admin/hints"
            className={({ isActive }) => isActive ? `${styles.link} ${styles.active}` : styles.link}
          >
            Pending Hints
          </NavLink>
        </nav>
        <NavLink to="/" className={styles.backLink}>Back to site</NavLink>
      </aside>
      <main className={styles.main}>
        <Outlet />
      </main>
    </div>
  )
}
