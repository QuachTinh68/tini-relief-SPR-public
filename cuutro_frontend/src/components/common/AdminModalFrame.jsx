export default function AdminModalFrame({
  open,
  wide = false,
  title,
  subtitle = '',
  onClose,
  children,
  footer,
}) {
  if (!open) return null
  return (
    <div className="aum-modal-backdrop" role="dialog" aria-modal="true" onMouseDown={onClose}>
      <div className={`aum-modal ${wide ? 'wide' : ''}`.trim()} onMouseDown={(event) => event.stopPropagation()}>
        <div className="aum-modal-head">
          <div>
            <h2>{title}</h2>
            {subtitle ? <p>{subtitle}</p> : null}
          </div>
          <button type="button" className="aum-icon-btn" aria-label="Đóng" onClick={onClose}>
            <i className="fa-solid fa-xmark" />
          </button>
        </div>
        <div className="aum-modal-body">{children}</div>
        {footer ? <div className="aum-modal-footer">{footer}</div> : null}
      </div>
    </div>
  )
}
