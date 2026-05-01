import { STEP_CONTENT } from '../../../features/volunteer-registration/constants/volunteerFormConstants'

export default function VolunteerStepIntro({ step, extraMicrocopy }) {
  const c = STEP_CONTENT[step]
  if (!c) return null
  const hideText = step === 0 || step === 1 || step === 2

  return (
    <div className="step-intro">
      <h3>{c.title}</h3>
      {!hideText && <p>{c.desc}</p>}
      {!hideText && <p className="step-boost">{c.boost}</p>}
    </div>
  )
}
