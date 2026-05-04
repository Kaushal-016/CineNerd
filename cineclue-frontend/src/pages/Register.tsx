import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import OnboardingSteps from '../components/onboarding/OnboardingSteps'
import Button from '../components/shared/Button'
import { useAuth } from '../Provider/useAuth'
import styles from './Register.module.css'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [step, setStep] = useState(1)
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleAccountSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await register(username, email, password)
      setStep(2)
      navigate('/play')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.glow} />

      <div className={styles.headerSection}>
        <h1 className={styles.heading}>
          {step === 1 && <>Create your <em className={styles.accent}>account.</em></>}
          {step === 2 && <>Choose your <em className={styles.accent}>game.</em></>}
        </h1>
        <p className={styles.subtitle}>
          {step === 1 && 'Choose a username and set your credentials.'}
          {step === 2 && 'Pick a mode and start guessing.'}
        </p>
      </div>

      <OnboardingSteps currentStep={step} />

      <div className={styles.content}>
        {step === 1 && (
          <form className={styles.form} onSubmit={handleAccountSubmit}>
            <div className={styles.field}>
              <label className={styles.label}>Username</label>
              <input
                className={styles.input}
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="cinephile_42"
                required
              />
            </div>
            <div className={styles.field}>
              <label className={styles.label}>Email</label>
              <input
                className={styles.input}
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@email.com"
                required
              />
            </div>
            <div className={styles.field}>
              <label className={styles.label}>Password</label>
              <input
                className={styles.input}
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Choose a strong password"
                required
              />
            </div>
            {error && <div className={styles.error}>{error}</div>}
            <Button variant="primary" size="lg" disabled={loading}>
              {loading ? 'Creating...' : 'Continue'}
            </Button>
          </form>
        )}
      </div>
    </div>
  )
}
