export default function AppModal({ title, open, children, footer }) {
  if (!open) return null
  return (
    <div className="cm-modal-backdrop" role="dialog" aria-modal="true">
      <div className="cm-modal">
        <h2>{title}</h2>
        <div className="cm-modal-body">{children}</div>
        {footer ? <div className="cm-modal-footer">{footer}</div> : null}
      </div>
    </div>
  )
}
