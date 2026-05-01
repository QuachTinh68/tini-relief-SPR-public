import { STEPS } from '../../../features/volunteer-registration/constants/volunteerFormConstants'

export default function VolunteerWizardSteps({ currentStep, onGo }) {
  return (
    <div className="wizard-steps">
      {STEPS.map((_, i) => (
        <button
          key={STEPS[i][0]}
          type="button"
          className={`step ${currentStep === i ? 'active' : i < currentStep ? 'done' : ''}`}
          onClick={() => onGo(i)}
          aria-label={`Bước ${i + 1}: ${STEPS[i][0]} — ${STEPS[i][1]}`}
          title={`Bước ${i + 1}: ${STEPS[i][0]}`}
        />
      ))}
    </div>
  )
}
