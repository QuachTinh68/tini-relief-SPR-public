import PropTypes from 'prop-types'

const STEP = ['Đăng ký', 'Duyệt', 'Đang gửi', 'Đã nhận']

export default function AssignedDetailPanel({
  detail, acceptedValues, onBack, onApproveAll, onUpdateAccepted, onSaveApproved, onApproveItem, onRejectItem,
}) {
  if (!detail) return null
  const step = detail.status === 'CONFIRMED' ? 4 : detail.status === 'SCHEDULED' || detail.status === 'RECEIVED_PENDING_CONFIRM' ? 3 : detail.status === 'NEED_MORE_INFO' ? 2 : 1
  return (
    <section className="panel">
      <div className="section-head">
        <div><h2>Chi tiết {detail.id}</h2><p>{detail.donor} · {detail.campaignName}</p></div>
        <button type="button" className="btn btn-light" onClick={onBack}>Quay lại danh sách</button>
      </div>
      <div className="ticket-grid">
        <div className="ticket-field"><span>Người đóng góp</span><strong>{detail.donor} {detail.phone ? `· ${detail.phone}` : ''}</strong></div>
        <div className="ticket-field"><span>Ngày tạo</span><strong>{new Date(detail.createdAt).toLocaleString('vi-VN')}</strong></div>
        <div className="ticket-field"><span>Chiến dịch</span><strong>{detail.campaignName}</strong></div>
        <div className="ticket-field"><span>Điểm tập kết / phương thức</span><strong>{detail.point}</strong></div>
      </div>
      <div className="notice blue"><strong>Phân quyền:</strong> Volunteer được ghi số lượng thực nhận, tình trạng hàng, minh chứng và có thể xác nhận hoàn tất phiếu tương tự luồng Admin.</div>
      <div className="section-head" style={{ marginTop: 12 }}><h2>Hạng mục đóng góp</h2><button type="button" className="btn btn-light btn-sm" onClick={onApproveAll}>Duyệt tất cả</button></div>
      <div className="items">
      {detail.items.map((item) => (
        <article key={item.id} className="item">
          <div className="item-top">
            <div><div className="item-title">{item.name}</div><div className="item-meta">{item.note || ''}</div></div>
          </div>
          <div className="quantity-group">
            <div className="metrics">
              <div className="metric"><div className="k">Đã tiếp nhận</div><div className="v">{item.received} {item.unit}</div></div>
              <div className="metric"><div className="k">Còn thiếu</div><div className="v warn">{Math.max(0, item.pledged - item.received)} {item.unit}</div></div>
              <div className="metric">
                <div className="metric-stack">
                  <div><div className="metric-title">Số lượng</div><div className="metric-sub">Người ủng hộ đăng ký</div><div className="v">{item.pledged} {item.unit}</div></div>
                  <div>
                    <div className="metric-title">Đã duyệt</div>
                    <div className="metric-inline">
                      <input className="qty-input" value={acceptedValues[item.id] ?? item.accepted} onChange={(event) => onUpdateAccepted(item.id, event.target.value)} type="number" />
                      <span className="unit">{item.unit}</span>
                      <button type="button" className="mini-btn solid" onClick={() => onSaveApproved(item.id)}>Lưu</button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="progress-wrap"><div className="progress-label"><span>Tiến độ thực nhận</span><strong>{Math.min(100, Math.round((item.received / (item.pledged || 1)) * 100))}%</strong></div><div className="progress"><span style={{ width: `${Math.min(100, Math.round((item.received / (item.pledged || 1)) * 100))}%` }} /></div></div>
          </div>
          <div className="flow-row">
            <div className="item-stepper">
              <div className="item-stepper-title">Tiến trình hạng mục</div>
              <div className="item-stepper-track">{STEP.map((label, idx) => <div key={label} className={`item-stepper-node ${idx + 1 < step ? 'done' : ''} ${idx + 1 === step ? 'active' : ''}`}><div className="item-stepper-dot" /><span>{label}</span></div>)}</div>
            </div>
            <div className="actions"><button type="button" className="action-btn no" onClick={() => onRejectItem(item.id)}>✖ Từ chối</button><button type="button" className="action-btn ok" onClick={() => onApproveItem(item.id)}>✔ Duyệt</button></div>
          </div>
        </article>
      ))}
      </div>
      <div className="drawer-foot" style={{ padding: '14px 0 0', borderTop: '1px solid rgba(15,23,42,.08)', marginTop: 14 }}><button type="button" className="btn btn-light" onClick={onBack}>Đóng</button></div>
    </section>
  )
}

AssignedDetailPanel.propTypes = {
  detail: PropTypes.object,
  acceptedValues: PropTypes.object,
  onBack: PropTypes.func.isRequired,
  onApproveAll: PropTypes.func.isRequired,
  onUpdateAccepted: PropTypes.func.isRequired,
  onSaveApproved: PropTypes.func.isRequired,
  onApproveItem: PropTypes.func.isRequired,
  onRejectItem: PropTypes.func.isRequired,
}

AssignedDetailPanel.defaultProps = {
  detail: null,
  acceptedValues: {},
}
