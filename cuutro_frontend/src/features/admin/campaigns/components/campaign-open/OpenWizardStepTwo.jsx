export default function OpenWizardStepTwo({
  search,
  onSearchChange,
  nearOnly,
  onToggleNear,
  quickFilter,
  onQuickFilterChange,
  onClearRecipients,
  recipientRows,
  selectedIds,
  onToggleRecipient,
  subject,
  onSubjectChange,
  message,
  onMessageChange,
  signatureMode,
  onSignatureModeChange,
  attachPdf,
  onAttachPdfChange,
  sendCopy,
  onSendCopyChange,
  saveAudit,
  onSaveAuditChange,
  sendTestFirst,
  onSendTestFirstChange,
  pdfSnapshotLabel,
  onOpenSignature,
}) {
  const selectedCount = selectedIds.size

  return (
    <div className="acdv2-wizard-grid acdv2-step2-grid">
      <div className="acdv2-wizard-pane">
        <h4>Người nhận nội bộ</h4>
        <div className="acdv2-recipient-tools">
          <input
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Tìm theo tên/email/địa bàn..."
          />
          <button type="button" className="acdv2-btn acdv2-btn-light" onClick={onToggleNear}>
            {nearOnly ? 'Hiện tất cả' : 'Gần địa bàn'}
          </button>
        </div>
        <div className="acdv2-recipient-actions">
          <select value={quickFilter} onChange={(e) => onQuickFilterChange(e.target.value)}>
            <option value="DEFAULT">Gợi ý mặc định</option>
            <option value="ADMIN">Tất cả admin</option>
            <option value="VOLUNTEER">Tất cả volunteer</option>
            <option value="AREA">Nhóm vận hành chiến dịch</option>
            <option value="FOLLOWER">Theo dõi chiến dịch</option>
          </select>
          <button type="button" className="acdv2-btn acdv2-btn-light" onClick={onClearRecipients}>
            Bỏ chọn
          </button>
        </div>
        <div className="acdv2-small">Đã chọn: {selectedCount} người nhận</div>
        <div className="acdv2-recipient-list">
          {recipientRows.length === 0 ? (
            <div className="acdv2-notice">Không có user phù hợp bộ lọc.</div>
          ) : (
            recipientRows.map((u) => {
              const checked = selectedIds.has(u.userId)
              const disabled = !u.email
              const initials = String(u.fullName || 'U')
                .split(' ')
                .map((p) => p[0])
                .join('')
                .slice(0, 2)
                .toUpperCase()
              return (
                <label
                  key={u.userId}
                  className={`acdv2-recipient-item ${disabled ? 'is-disabled' : ''}`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    disabled={disabled}
                    onChange={() => onToggleRecipient(u.userId)}
                  />
                  <span className="acdv2-avatar-dot">{initials}</span>
                  <div>
                    <strong>{u.fullName}</strong>
                    <div className="acdv2-small">
                      {u.email || 'Thiếu email'} · {u.accountRole}
                      {u.distanceKm != null ? ` · ${u.distanceKm.toFixed(1)} km` : ''}
                    </div>
                  </div>
                  <span className="acdv2-recipient-status">
                    <span className={`acdv2-status-dot ${u.email ? 'ok' : 'miss'}`} />
                    {u.email ? 'Sẵn sàng' : 'Thiếu email'}
                  </span>
                </label>
              )
            })
          )}
        </div>
      </div>
      <div className="acdv2-wizard-pane">
        <h4>Nội dung email</h4>
        <div className="acdv2-field">
          <label>Subject</label>
          <input value={subject} onChange={(e) => onSubjectChange(e.target.value)} />
        </div>
        <div className="acdv2-field" style={{ marginTop: 8 }}>
          <label>Lời nhắn ngắn</label>
          <textarea value={message} onChange={(e) => onMessageChange(e.target.value)} rows={4} />
        </div>
        <div className="acdv2-field" style={{ marginTop: 8 }}>
          <label>Kiểu ký PDF</label>
          <select value={signatureMode} onChange={(e) => onSignatureModeChange(e.target.value)}>
            <option value="NONE">Không ký</option>
            <option value="VISUAL">Chữ ký hiển thị</option>
            <option value="VISUAL_QR">Chữ ký + QR verify</option>
          </select>
        </div>
        <div className="acdv2-option-list">
          <label className="acdv2-option-row">
            <input
              type="checkbox"
              checked={attachPdf}
              onChange={(e) => onAttachPdfChange(e.target.checked)}
            />{' '}
            Đính kèm PDF ký
          </label>
          <label className="acdv2-option-row">
            <input type="checkbox" checked={sendCopy} onChange={(e) => onSendCopyChange(e.target.checked)} /> Gửi bản
            sao cho tôi
          </label>
          <label className="acdv2-option-row">
            <input type="checkbox" checked={saveAudit} onChange={(e) => onSaveAuditChange(e.target.checked)} /> Lưu vào
            nhật ký hệ thống
          </label>
          <label className="acdv2-option-row">
            <input
              type="checkbox"
              checked={sendTestFirst}
              onChange={(e) => onSendTestFirstChange(e.target.checked)}
            />{' '}
            Gửi thử trước
          </label>
        </div>
        <div className="acdv2-small" style={{ marginTop: 8 }}>
          PDF snapshot: <span>{pdfSnapshotLabel}</span>
        </div>
        <div style={{ marginTop: 10 }}>
          <button type="button" className="acdv2-btn acdv2-btn-light" onClick={onOpenSignature}>
            Chữ ký & xác nhận
          </button>
        </div>
      </div>
    </div>
  )
}
