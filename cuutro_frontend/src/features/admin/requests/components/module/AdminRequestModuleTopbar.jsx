import PropTypes from 'prop-types'

/** Tiêu đề trang — dùng cùng class `topbar` như DonationsListPage (adminDonations.css). */
export default function AdminRequestModuleTopbar({ eyebrow, title, children }) {
  return (
    <header className="topbar">
      <div>
        {eyebrow ? <div className="arm-eyebrow">{eyebrow}</div> : null}
        <h1>{title}</h1>
      </div>
      {children ? <div className="topbar-actions">{children}</div> : null}
    </header>
  )
}

AdminRequestModuleTopbar.propTypes = {
  eyebrow: PropTypes.string,
  title: PropTypes.string.isRequired,
  children: PropTypes.node,
}

AdminRequestModuleTopbar.defaultProps = {
  eyebrow: '',
  children: null,
}
