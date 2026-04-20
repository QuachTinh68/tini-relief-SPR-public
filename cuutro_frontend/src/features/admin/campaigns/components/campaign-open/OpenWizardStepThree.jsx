export default function OpenWizardStepThree({
  previewText,
  recipientCount,
  sendCopy,
  subject,
  attachPdf,
  signatureMode,
  pdfLabel,
  recipientNames,
  sendResult,
}) {
  return (
    <div className="acdv2-wizard-grid acdv2-step3-grid">
      <div className="acdv2-wizard-pane">
        <h4>Xem trước email</h4>
        <div className="acdv2-email-preview-shell">
          <div className="acdv2-email-preview-head">Mô phỏng giao diện email nội bộ</div>
          <div className="acdv2-preview-box">{previewText}</div>
        </div>
      </div>
      <div className="acdv2-wizard-pane">
        <h4>Tổng hợp gửi</h4>
        <div className="acdv2-summary-kpi">
          <span>Số người nhận</span>
          <strong>{recipientCount + (sendCopy ? 1 : 0)}</strong>
        </div>
        <div className="acdv2-small">
          PDF ký: <strong>{attachPdf ? pdfLabel : 'Không đính kèm'}</strong>
        </div>
        <div className="acdv2-small">
          Subject: <strong>{subject || '—'}</strong>
        </div>
        <div className="acdv2-small" style={{ marginTop: 8 }}>
          Kiểu ký: <strong>{signatureMode}</strong>
        </div>
        <div className="acdv2-small" style={{ marginTop: 8 }}>
          Danh sách người nhận:
        </div>
        <div className="acdv2-recipient-chip-list">
          {recipientNames.length
            ? recipientNames.map((n, i) => (
                <span key={`${n}-${i}`} className="acdv2-recipient-chip">
                  {n}
                </span>
              ))
            : '—'}
        </div>
        {sendResult ? (
          <div
            className={`acdv2-notice ${sendResult.ok ? 'acdv2-notice-success' : 'acdv2-notice-error'}`}
            style={{ marginTop: 10 }}
            // eslint-disable-next-line react/no-danger
            dangerouslySetInnerHTML={{ __html: sendResult.message }}
          />
        ) : null}
      </div>
    </div>
  )
}
