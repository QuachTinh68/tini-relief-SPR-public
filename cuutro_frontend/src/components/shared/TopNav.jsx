import PropTypes from 'prop-types'

import '../../assets/styles/landing/TopNav.css'

function TopNav({
  brandIconClass,
  brandLabel,
  brandLogoSrc,
  items,
  phoneLabel,
  ctaLabel,
}) {
  return (
    <header className="t3-header">
      <div className="t3-logo">
        {brandLogoSrc ? (
          <img className="t3-logo-img" src={brandLogoSrc} alt={`${brandLabel} logo`} />
        ) : (
          <i className={brandIconClass} aria-hidden="true" />
        )}{' '}
        {brandLabel}
      </div>

      <ul className="t3-nav-links" aria-label="Primary">
        {items.map((item) => (
          <li key={item.label}>
            {item.label}{' '}
            {item.hasDropdown ? (
              <i className="fa-solid fa-angle-down" aria-hidden="true" />
            ) : null}
          </li>
        ))}
      </ul>

      <div className="t3-header-right">
        <span>
          <i className="fa-solid fa-phone" aria-hidden="true" /> {phoneLabel}
        </span>
        <div className="t3-header-icons" aria-label="Header actions">
          <i className="fa-solid fa-magnifying-glass" aria-hidden="true" />
          <i className="fa-regular fa-user" aria-hidden="true" />
        </div>
        <button className="t3-btn t3-btn-orange" type="button">
          {ctaLabel}
        </button>
      </div>
    </header>
  )
}

TopNav.propTypes = {
  brandIconClass: PropTypes.string,
  brandLabel: PropTypes.string.isRequired,
  brandLogoSrc: PropTypes.string,
  items: PropTypes.arrayOf(
    PropTypes.shape({
      label: PropTypes.string.isRequired,
      hasDropdown: PropTypes.bool,
    }),
  ).isRequired,
  phoneLabel: PropTypes.string.isRequired,
  ctaLabel: PropTypes.string.isRequired,
}

export default TopNav

