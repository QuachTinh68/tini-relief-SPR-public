import PropTypes from 'prop-types'
import { RELIEF_STEPS } from '../constants/reliefRequestDefaults'

function ReliefStepper({ currentStep }) {
  return (
    <section className="rr-stepper">
      {RELIEF_STEPS.map((step) => {
        const done = step.id < currentStep
        const active = step.id === currentStep
        return (
          <div key={step.id} className={`rr-step ${done ? 'done' : ''} ${active ? 'active' : ''}`}>
            <div className="rr-step-num">{done ? '✓' : step.id}</div>
            <div>
              <div className="rr-step-title">{step.title}</div>
              <div className="rr-step-desc">{done ? 'Đã hoàn tất' : step.desc}</div>
            </div>
          </div>
        )
      })}
    </section>
  )
}

ReliefStepper.propTypes = {
  currentStep: PropTypes.number.isRequired,
}

export default ReliefStepper

