import styles from './OnboardingSteps.module.css'

type OnboardingStepsProps = {
  currentStep: number
}

const steps = [
  { label: 'ACCOUNT', title: 'cinephile_42', subtitle: 'you@email.com' },
  { label: 'PLAY', title: 'Choose a mode', subtitle: 'Daily, random, or genre' },
]

export default function OnboardingSteps({ currentStep }: OnboardingStepsProps) {
  return (
    <div className={styles.wrapper}>
      <span className={styles.label}>STEP {currentStep} OF 2 &middot; ONBOARDING</span>

      <div className={styles.cards}>
        {steps.map((step, i) => {
          const stepNum = i + 1
          const isCompleted = stepNum < currentStep
          const isActive = stepNum === currentStep
          const isPending = stepNum > currentStep

          return (
            <div
              key={i}
              className={`${styles.card} ${isActive ? styles.active : ''} ${isPending ? styles.pending : ''}`}
            >
              <div className={styles.cardIcon}>
                {isCompleted ? (
                  <span className={styles.checkIcon}>&#10003;</span>
                ) : (
                  <span className={`${styles.numberBadge} ${isActive ? styles.numberActive : ''}`}>
                    {String(stepNum).padStart(2, '0')}
                  </span>
                )}
              </div>
              <div className={styles.cardContent}>
                <span className={styles.stepLabel}>
                  &#9312; {step.label}
                </span>
                <span className={styles.stepTitle}>{step.title}</span>
                <span className={styles.stepSub}>{step.subtitle}</span>
              </div>
            </div>
          )
        })}
      </div>

      <div className={styles.progress}>
        {steps.map((_, i) => (
          <div
            key={i}
            className={`${styles.bar} ${i + 1 < currentStep ? styles.barDone : ''} ${i + 1 === currentStep ? styles.barActive : ''}`}
          />
        ))}
      </div>
    </div>
  )
}
