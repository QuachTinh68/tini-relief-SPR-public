import PropTypes from 'prop-types'

import { WORKFLOW_STEPS } from '../../data/aboutContent'
import AboutEyebrow from '../ui/AboutEyebrow'
import AboutReveal from '../ui/AboutReveal'
import AboutSectionTitle from '../ui/AboutSectionTitle'

export default function AboutWorkflowSection() {
  return (
    <section className="flow" id="workflow">
      <div className="container">
        <AboutReveal className="flow-intro">
          <AboutEyebrow hideLine>Luồng vận hành</AboutEyebrow>
          <AboutSectionTitle>Từ lời kêu gọi đến kết quả có thể theo dõi.</AboutSectionTitle>
          <p className="section-lead">
            Mỗi bước được thiết kế để các bên liên quan hiểu rõ trạng thái hiện tại và hành động tiếp theo.
          </p>
        </AboutReveal>

        <div className="steps">
          {WORKFLOW_STEPS.map((step) => (
            <AboutReveal key={step.title} className="step" as="article">
              <div className="step-icon">
                <i className={step.icon} aria-hidden="true" />
              </div>
              <div className="step-body">
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </div>
            </AboutReveal>
          ))}
        </div>
      </div>
    </section>
  )
}

AboutWorkflowSection.propTypes = {}
