export default function AidCard({ title, subtitle, children, className = '', titleIcon }) {
  return (
    <article className={`ad-card ${className}`.trim()}>
      {(title || subtitle) ? (
        <header className="ad-card-head">
          {title ? (
            <h3 className="ad-card-title">
              {titleIcon ? <i className={`${titleIcon} ad-card-title-icon`} aria-hidden /> : null}
              {title}
            </h3>
          ) : null}
          {subtitle ? <small className="ad-card-subtitle">{subtitle}</small> : null}
        </header>
      ) : null}
      {children}
    </article>
  )
}

