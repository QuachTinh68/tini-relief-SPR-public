import PropTypes from 'prop-types'

export default function AboutSectionTitle({ children, as: Tag = 'h2', className = '' }) {
  return <Tag className={`section-title ${className}`.trim()}>{children}</Tag>
}

AboutSectionTitle.propTypes = {
  children: PropTypes.node.isRequired,
  as: PropTypes.string,
  className: PropTypes.string,
}
