import PropTypes from 'prop-types'
import ReliefStepper from './ReliefStepper'

function ReliefShell({ title, subtitle, currentStep, heroAction, main, aside }) {
  return (
    <div className="rr-shell">
      <section className="rr-hero">
        <div className="rr-hero-top">
          <h1>{title}</h1>
          {heroAction}
        </div>
        {subtitle ? <p>{subtitle}</p> : null}
      </section>
      <ReliefStepper currentStep={currentStep} />
      <section className={`rr-layout ${aside ? '' : 'no-aside'}`}>
        <div className="rr-card">{main}</div>
        {aside ? <aside className="rr-card">{aside}</aside> : null}
      </section>
    </div>
  )
}

ReliefShell.propTypes = {
  title: PropTypes.string.isRequired,
  subtitle: PropTypes.string.isRequired,
  currentStep: PropTypes.number.isRequired,
  heroAction: PropTypes.node,
  main: PropTypes.node.isRequired,
  aside: PropTypes.node,
}

ReliefShell.defaultProps = {
  heroAction: null,
  aside: null,
}

export default ReliefShell

