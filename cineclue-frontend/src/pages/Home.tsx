import Navbar from '../components/layout/Navbar'
import Footer from '../components/layout/Footer'
import HeroSection from '../components/home/HeroSection'
import PuzzleCard from '../components/home/PuzzleCard'
import DailyChallenge from './DailyChallenge'
import styles from './Home.module.css'

export default function Home() {
  return (
    <div className={styles.page}>
      <Navbar />
      <main className={styles.main}>
        <HeroSection />
        <div className={styles.right}>
          <PuzzleCard />
        </div>
      </main>

      <section id="daily">
        <DailyChallenge />
      </section>

      <Footer />
    </div>
  )
}
