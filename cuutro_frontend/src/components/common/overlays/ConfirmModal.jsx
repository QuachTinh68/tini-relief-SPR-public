import PropTypes from 'prop-types'

export default function ConfirmModal({ open, title, description, confirmText, cancelText, tone, onCancel, onConfirm }) {
  if (!open) return null
  return (
    <div className="modal-backdrop show" role="dialog" aria-modal="true" aria-label={title || 'Xác nhận'}>
      <div className="modal">
        <h3>{title || 'Xác nhận thao tác'}</h3>
        {description ? <p>{description}</p> : null}
        <div className="modal-footer">
          <button type="button" className="btn btn-light" onClick={onCancel}>{cancelText || 'Hủy'}</button>
          <button type="button" className={`btn ${tone === 'danger' ? 'btn-danger' : 'btn-primary'}`} onClick={onConfirm}>
            {confirmText || 'Xác nhận'}
          </button>
        </div>
      </div>
    </div>
  )
}

ConfirmModal.propTypes = {
  open: PropTypes.bool,
  title: PropTypes.string,
  description: PropTypes.string,
  confirmText: PropTypes.string,
  cancelText: PropTypes.string,
  tone: PropTypes.oneOf(['primary', 'danger']),
  onCancel: PropTypes.func.isRequired,
  onConfirm: PropTypes.func.isRequired,
}

ConfirmModal.defaultProps = {
  open: false,
  title: '',
  description: '',
  confirmText: '',
  cancelText: '',
  tone: 'primary',
}

