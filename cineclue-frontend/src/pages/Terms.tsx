import Navbar from '../components/layout/Navbar'
import Footer from '../components/layout/Footer'
import styles from './Legal.module.css'

export default function Terms() {
  return (
    <div className={styles.page}>
      <Navbar />
      <main className={styles.content}>
        <h1 className={styles.title}>Terms &amp; Conditions</h1>
        <p className={styles.updated}>Last updated: May 4, 2026</p>

        <section className={styles.section}>
          <h2>1. Acceptance of Terms</h2>
          <p>By accessing or using CineNerd, you agree to be bound by these Terms &amp; Conditions. If you do not agree, please do not use the service.</p>
        </section>

        <section className={styles.section}>
          <h2>2. Description of Service</h2>
          <p>CineNerd is a free movie and TV show guessing game. We provide daily challenges, random puzzles, leaderboards, and game history tracking. The service is provided "as is" without warranties of any kind.</p>
        </section>

        <section className={styles.section}>
          <h2>3. User Accounts</h2>
          <ul>
            <li>You may create one account per person.</li>
            <li>You are responsible for maintaining the security of your account credentials.</li>
            <li>You must provide accurate information when registering.</li>
            <li>We reserve the right to suspend or delete accounts that violate these terms.</li>
          </ul>
        </section>

        <section className={styles.section}>
          <h2>4. Acceptable Use</h2>
          <p>You agree not to:</p>
          <ul>
            <li>Use bots, scrapers, or automated tools to interact with the service.</li>
            <li>Exploit bugs or vulnerabilities to gain unfair advantages.</li>
            <li>Abuse the API or attempt to overload the service.</li>
            <li>Impersonate other users or misrepresent your identity.</li>
            <li>Share answers or spoilers for daily challenges publicly before the day ends.</li>
          </ul>
        </section>

        <section className={styles.section}>
          <h2>5. Content &amp; Attribution</h2>
          <p>Movie and TV show data displayed on CineNerd is sourced from <strong>TMDB (The Movie Database)</strong>. This product uses the TMDB API but is not endorsed or certified by TMDB.</p>
          <p>All movie titles, posters, and metadata are the property of their respective owners. CineNerd does not claim ownership of any third-party content.</p>
        </section>

        <section className={styles.section}>
          <h2>6. Intellectual Property</h2>
          <p>The CineNerd game design, hint system, scoring mechanics, and original content are the property of CineNerd. You may not copy, modify, or redistribute any part of the service without permission.</p>
        </section>

        <section className={styles.section}>
          <h2>7. Scores &amp; Leaderboards</h2>
          <p>Scores and leaderboard rankings are provided for entertainment purposes. We reserve the right to remove scores or reset leaderboards if we detect cheating or abuse.</p>
        </section>

        <section className={styles.section}>
          <h2>8. Service Availability</h2>
          <ul>
            <li>CineNerd may experience downtime for maintenance or updates.</li>
            <li>We reserve the right to modify, suspend, or discontinue the service at any time.</li>
            <li>We are not liable for any loss of data, scores, or progress.</li>
          </ul>
        </section>

        <section className={styles.section}>
          <h2>9. Limitation of Liability</h2>
          <p>CineNerd is provided "as is" without any warranties, express or implied. To the fullest extent permitted by law, we shall not be liable for any damages arising from your use of the service.</p>
        </section>

        <section className={styles.section}>
          <h2>10. Age Requirement</h2>
          <p>You must be at least 13 years old to use CineNerd. By using the service, you confirm that you meet this age requirement.</p>
        </section>

        <section className={styles.section}>
          <h2>11. Changes to Terms</h2>
          <p>We may update these Terms &amp; Conditions from time to time. Continued use of CineNerd after changes are posted constitutes acceptance of the revised terms.</p>
        </section>

        <section className={styles.section}>
          <h2>12. Contact</h2>
          <p>If you have questions about these Terms, contact us at <strong>kausijha016@gmail.com</strong>.</p>
        </section>
      </main>
      <Footer />
    </div>
  )
}
