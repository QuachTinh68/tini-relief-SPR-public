export default function OpenWizardStepOne({ campaignName, requestCode, areaLabel, checklistItems }) {
  const allOk = checklistItems.every((x) => x.ok)

  return (
    <div className="acdv2-wizard-grid acdv2-step1-grid">
      <div className="acdv2-wizard-pane acdv2-summary-pane">
        <h4>Tóm tắt campaign</h4>
        <div className="acdv2-summary-item">
          <div className="acdv2-small">Tên</div>
          <strong>{campaignName || '—'}</strong>
        </div>
        <div className="acdv2-summary-item">
          <div className="acdv2-small">Mã</div>
          <strong>{requestCode || '—'}</strong>
        </div>
        <div className="acdv2-summary-item">
          <div className="acdv2-small">Địa bàn</div>
          <strong>{areaLabel || '—'}</strong>
        </div>
      </div>
      <div className="acdv2-wizard-pane">
        <h4>Checklist điều kiện mở</h4>
        <div className="acdv2-checklist-list">
          {checklistItems.map((c) => (
            <div key={c.label} className={`acdv2-check-item ${c.ok ? 'ok' : 'fail'}`}>
              <span className="acdv2-check-icon">{c.ok ? '✓' : '!'}</span>
              <span>{c.label}</span>
            </div>
          ))}
        </div>
        {!allOk ? (
          <div className="acdv2-notice acdv2-notice-error" style={{ marginTop: 10 }}>
            Thiếu điều kiện mở chiến dịch. Vui lòng hoàn thiện trước khi tiếp tục.
          </div>
        ) : null}
      </div>
    </div>
  )
}
