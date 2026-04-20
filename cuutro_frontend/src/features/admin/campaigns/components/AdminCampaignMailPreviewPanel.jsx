import PropTypes from 'prop-types'

export default function AdminCampaignMailPreviewPanel({
  subject,
  body,
  onSubjectChange,
  onBodyChange,
  onCopySubject,
  onCopyBody,
}) {
  return (
    <div className="acd-panel">
      <h2 className="acd-h2">Thông báo qua email (xem trước)</h2>
      <p className="acd-lead">
        Soạn nội dung và sao chép vào hộp thư nội bộ. Việc gửi tự động từ máy chủ sẽ được nối API ở bước sau.
      </p>
      <div className="acd-field">
        <label htmlFor="acd-mail-sub">Tiêu đề</label>
        <input
          id="acd-mail-sub"
          value={subject}
          onChange={(e) => onSubjectChange(e.target.value)}
          placeholder="Tiêu đề email"
        />
        <button type="button" className="btn btn-light acd-btn-inline" onClick={onCopySubject}>
          Sao chép tiêu đề
        </button>
      </div>
      <div className="acd-field">
        <label htmlFor="acd-mail-body">Nội dung</label>
        <textarea
          id="acd-mail-body"
          rows={12}
          value={body}
          onChange={(e) => onBodyChange(e.target.value)}
          placeholder="Nội dung email…"
        />
        <button type="button" className="btn btn-light acd-btn-inline" onClick={onCopyBody}>
          Sao chép nội dung
        </button>
      </div>
      <div className="acd-preview-box" aria-hidden>
        <div className="acd-preview-label">Xem trước</div>
        <pre className="acd-preview-pre">{body || '—'}</pre>
      </div>
    </div>
  )
}

AdminCampaignMailPreviewPanel.propTypes = {
  subject: PropTypes.string.isRequired,
  body: PropTypes.string.isRequired,
  onSubjectChange: PropTypes.func.isRequired,
  onBodyChange: PropTypes.func.isRequired,
  onCopySubject: PropTypes.func.isRequired,
  onCopyBody: PropTypes.func.isRequired,
}
