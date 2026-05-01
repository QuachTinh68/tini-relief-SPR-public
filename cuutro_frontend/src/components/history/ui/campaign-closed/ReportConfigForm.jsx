export default function ReportConfigForm({ config, onChange, toggles, onToggle, signatureDataUrl, onOpenSignature, onClearSignature }) {
  return (
    <section className="panel hidden-print" style={{ padding: 16 }}>
      <div className="section-head">
        <div><h2 style={{ fontSize: 20 }}>Thiết lập gói báo cáo</h2></div>
      </div>

      <div className="field-grid" style={{ marginBottom: 12 }}>
        <div className="field">
          <label>Tên người ký</label>
          <input value={config.signerName} onChange={(e) => onChange({ signerName: e.target.value })} />
        </div>
        <div className="field">
          <label>Chức vụ</label>
          <input value={config.signerRole} onChange={(e) => onChange({ signerRole: e.target.value })} />
        </div>
      </div>

      <div className="field" style={{ marginBottom: 12 }}>
        <label>Người nhận báo cáo</label>
        <input value={config.recipient} onChange={(e) => onChange({ recipient: e.target.value })} />
      </div>

      <div className="field" style={{ marginBottom: 12 }}>
        <label>Nơi báo cáo</label>
        <input value={config.reportPlace || ''} onChange={(e) => onChange({ reportPlace: e.target.value })} />
        <div className="sub" style={{ marginTop: 6 }}>
          Ngày hiện tại: <strong>{config.reportDate}</strong>
        </div>
      </div>

      <div className="field" style={{ marginBottom: 12 }}>
        <label>Thư tri ân / mở đầu</label>
        <textarea rows={5} value={config.intro} onChange={(e) => onChange({ intro: e.target.value })} />
      </div>

      <div className="field" style={{ marginBottom: 12 }}>
        <label>Chữ ký xác nhận</label>
        <div className="sub" style={{ marginBottom: 10 }}>
          {signatureDataUrl ? 'Đã có chữ ký trên biểu mẫu.' : 'Chưa có chữ ký xác nhận.'}
        </div>
        <div style={{ border: '1px solid var(--line)', borderRadius: 14, padding: 10, background: '#fff', minHeight: 86, display: 'grid', placeItems: 'center' }}>
          {signatureDataUrl ? <img src={signatureDataUrl} alt="Chữ ký" style={{ maxWidth: '100%', maxHeight: 78, objectFit: 'contain' }} /> : <span className="sub">Chưa có chữ ký</span>}
        </div>
        <div className="toolbar" style={{ marginTop: 10 }}>
          <button type="button" className="btn btn-light btn-sm" onClick={onOpenSignature}>
            Mở khung ký
          </button>
          <button type="button" className="btn btn-red btn-sm" onClick={onClearSignature} disabled={!signatureDataUrl}>
            Xóa chữ ký
          </button>
        </div>
      </div>

      <div className="toggle-list">
        <div className="toggle">
          <div><strong>Trang thư ngỏ</strong><div className="sub">Trang cảm ơn và bối cảnh</div></div>
          <label className="switch"><input type="checkbox" checked={toggles.letter} onChange={(e) => onToggle({ letter: e.target.checked })} /><span className="slider" /></label>
        </div>
        <div className="toggle">
          <div><strong>Trang accountability form</strong><div className="sub">Mục tiêu, triển khai, tài chính, xác nhận</div></div>
          <label className="switch"><input type="checkbox" checked={toggles.accountability} onChange={(e) => onToggle({ accountability: e.target.checked })} /><span className="slider" /></label>
        </div>
        <div className="toggle">
          <div><strong>Phụ lục ảnh / video</strong><div className="sub">Chỉ lấy tệp đánh dấu “Trong PDF”</div></div>
          <label className="switch"><input type="checkbox" checked={toggles.evidence} onChange={(e) => onToggle({ evidence: e.target.checked })} /><span className="slider" /></label>
        </div>
        <div className="toggle">
          <div><strong>Trang sao kê & thống kê</strong><div className="sub">Top donor, phân bổ theo loại, bảng sao kê</div></div>
          <label className="switch"><input type="checkbox" checked={toggles.ledger} onChange={(e) => onToggle({ ledger: e.target.checked })} /><span className="slider" /></label>
        </div>
      </div>
    </section>
  )
}

