import PropTypes from 'prop-types'

export default function AboutReveal({ children, className = '', as: Tag = 'div' }) {
  return <Tag className={`reveal ${className}`.trim()}>{children}</Tag>
}

AboutReveal.propTypes = {
  children: PropTypes.node.isRequired,
  className: PropTypes.string,
  as: PropTypes.string,
}
