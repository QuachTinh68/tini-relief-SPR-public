import PropTypes from 'prop-types'

export default function PanelHeader({ title, badgeText, badgeClassName }) {
  return (
    <div className="section-head">
      <h2>{title}</h2>
      {badgeText ? <span className={badgeClassName}>{badgeText}</span> : null}
    </div>
  )
}

PanelHeader.propTypes = {
  title: PropTypes.string.isRequired,
  badgeText: PropTypes.string,
  badgeClassName: PropTypes.string,
}

PanelHeader.defaultProps = {
  badgeText: '',
  badgeClassName: 'pill',
}

