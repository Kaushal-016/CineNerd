import Navbar from '../components/layout/Navbar'
import Footer from '../components/layout/Footer'
import styles from './Legal.module.css'

export default function Privacy() {
  return (
    <div className={styles.page}>
      <Navbar />
      <main className={styles.content}>
        <h1 className={styles.title}>Privacy Policy</h1>
        <p className={styles.updated}>Last updated: May 4, 2026</p>

        <section className={styles.section}>
          <h2>1. Information We Collect</h2>
          <p>When you create an account, we collect:</p>
          <ul>
            <li><strong>Account information:</strong> username, email address, and a securely hashed password.</li>
            <li><strong>Guest sessions:</strong> if you play as a guest, we generate an anonymous session identifier. No personal information is collected.</li>
          </ul>
          <p>As you use CineNerd, we automatically collect:</p>
          <ul>
            <li><strong>Game data:</strong> guesses, scores, hints used, time taken, and game history.</li>
            <li><strong>Leaderboard entries:</strong> your username and scores displayed publicly on the leaderboard.</li>
            <li><strong>Authentication cookies:</strong> we use HTTP-only cookies to keep you signed in. We do not use tracking or advertising cookies.</li>
          </ul>
        </section>

        <section className={styles.section}>
          <h2>2. How We Use Your Information</h2>
          <ul>
            <li>To operate the game: track your progress, display hints, calculate scores.</li>
            <li>To maintain leaderboards and game history.</li>
            <li>To authenticate your sessions via cookies.</li>
            <li>To set and deliver daily challenges.</li>
          </ul>
          <p>We do <strong>not</strong> use your information for advertising, marketing emails, or profiling.</p>
        </section>

        <section className={styles.section}>
          <h2>3. Information Sharing</h2>
          <p>We do not sell, rent, or share your personal information with third parties, except:</p>
          <ul>
            <li><strong>Public leaderboard:</strong> your username and scores are visible to other users.</li>
            <li><strong>Legal requirements:</strong> we may disclose information if required by law.</li>
          </ul>
        </section>

        <section className={styles.section}>
          <h2>4. Third-Party Services</h2>
          <p>CineNerd uses the following third-party services:</p>
          <ul>
            <li><strong>TMDB (The Movie Database):</strong> movie and TV show metadata (titles, posters, genres) is sourced from TMDB's API. This product uses the TMDB API but is not endorsed or certified by TMDB. See <a href="https://www.themoviedb.org/privacy-policy" target="_blank" rel="noopener noreferrer" className={styles.extLink}>TMDB's Privacy Policy</a>.</li>
          </ul>
        </section>

        <section className={styles.section}>
          <h2>5. Cookies</h2>
          <p>We use a single HTTP-only authentication cookie to maintain your login session. We do not use analytics, tracking, or advertising cookies.</p>
        </section>

        <section className={styles.section}>
          <h2>6. Data Retention</h2>
          <p>Your account and game data are retained as long as your account is active. Guest session data may be periodically deleted.</p>
        </section>

        <section className={styles.section}>
          <h2>7. Your Rights</h2>
          <p>You may request to:</p>
          <ul>
            <li>Access the personal data we hold about you.</li>
            <li>Delete your account and all associated data.</li>
          </ul>
          <p>To make a request, contact us at <strong>kausijha016@gmail.com</strong>.</p>
        </section>

        <section className={styles.section}>
          <h2>8. Children's Privacy</h2>
          <p>CineNerd is not intended for children under 13. We do not knowingly collect personal information from children under 13.</p>
        </section>

        <section className={styles.section}>
          <h2>9. Changes to This Policy</h2>
          <p>We may update this Privacy Policy from time to time. Changes will be posted on this page with an updated revision date.</p>
        </section>

        <section className={styles.section}>
          <h2>10. Contact</h2>
          <p>If you have questions about this Privacy Policy, contact us at <strong>kausijha016@gmail.com</strong>.</p>
        </section>
      </main>
      <Footer />
    </div>
  )
}
