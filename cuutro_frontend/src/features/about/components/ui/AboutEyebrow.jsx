import PropTypes from 'prop-types'

export default function AboutEyebrow({ children, hideLine = false }) {
  return (
    <div className={`eyebrow${hideLine ? ' eyebrow--plain' : ''}`}>
      {children}
    </div>
  )
}

AboutEyebrow.propTypes = {
  children: PropTypes.node.isRequired,
  hideLine: PropTypes.bool,
}
