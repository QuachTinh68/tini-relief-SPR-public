export default function AidCard({ title, subtitle, children, className = '' }) {
  return (
    <article className={`ad-card ${className}`.trim()}>
      {(title || subtitle) ? (
        <header className="ad-card-head">
          {title ? <h3 className="ad-card-title">{title}</h3> : null}
          {subtitle ? <small className="ad-card-subtitle">{subtitle}</small> : null}
        </header>
      ) : null}
      {children}
    </article>
  )
}

