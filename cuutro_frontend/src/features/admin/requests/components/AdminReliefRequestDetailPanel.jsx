import PropTypes from 'prop-types'

import { getReliefRequestStatusMeta } from '../../../common/constants/reliefRequestStatus'
import { senderTypeLabel, severityMeta } from '../utils/adminReliefRequestUtils'

function formatNeed(need) {
  if (need.kind === 'CASH') {
    return `${Number(need.amount || 0).toLocaleString('vi-VN')} VNĐ`
  }
  return `${need.qty || need.amount || 0} ${need.unit || ''}`.trim()
}

export default function AdminReliefRequestDetailPanel({
  open,
  detail,
  statusUpdating,
  onClose,
  onApprove,
  onReject,
}) {
  const statusMeta = getReliefRequestStatusMeta(detail?.status)
  const urgency = severityMeta(detail?.severity)
  const isLocked = ['VERIFIED', 'REJECTED', 'CONVERTED_TO_CAMPAIGN', 'CLOSED'].includes(String(detail?.status || '').toUpperCase())

  return (
    <>
      <div className={`arr-side-panel-overlay ${open ? 'show' : ''}`} onClick={onClose} />
      <aside className={`arr-side-panel ${open ? 'show' : ''}`}>
        <div className="arr-panel-header">
          <h2>{detail?.code || 'Chi tiết yêu cầu'}</h2>
          <button className="close-panel" type="button" onClick={onClose}><i className="fa-solid fa-xmark" /></button>
        </div>

        <div className="arr-panel-body">
          <div className={`badge status-${statusMeta.badgeClass}`} style={{ marginBottom: 16 }}>{statusMeta.label}</div>

          <div className="info-group">
            <h4><i className="fa-solid fa-circle-info" /> Thông tin chung</h4>
            <div className="info-row"><span>Tiêu đề</span><strong>{detail?.title || '—'}</strong></div>
            <div className="info-row"><span>Mức độ khẩn</span><strong>{urgency.label}</strong></div>
            <div className="info-row"><span>Mô tả</span><strong>{detail?.description || '—'}</strong></div>
          </div>

          <div className="info-group">
            <h4><i className="fa-solid fa-address-card" /> Người liên hệ</h4>
            <div className="info-row"><span>Họ tên</span><strong>{detail?.requesterName || '—'}</strong></div>
            <div className="info-row"><span>Số điện thoại</span><strong>{detail?.contactPhone || '—'}</strong></div>
            <div className="info-row"><span>Loại</span><strong>{senderTypeLabel(detail?.senderType)}</strong></div>
          </div>

          <div className="info-group">
            <h4><i className="fa-solid fa-location-dot" /> Địa bàn cứu trợ</h4>
            <div className="info-row"><span>Địa chỉ</span><strong>{detail?.addressText || '—'}</strong></div>
            <div className="info-row"><span>Số người ảnh hưởng</span><strong>{detail?.affectedPeople || 0}</strong></div>
          </div>

          <div className="info-group">
            <h4><i className="fa-solid fa-box-open" /> Nhu cầu</h4>
            <ul className="arr-needs-list">
              {(detail?.needs || []).length ? (detail.needs || []).map((need) => (
                <li key={need.id || `${need.kind}-${need.name}`}>{need.kind} · {need.name || 'Hạng mục'}: {formatNeed(need)}</li>
              )) : <li>Chưa có dữ liệu nhu cầu</li>}
            </ul>
          </div>
        </div>

        <div className="arr-panel-footer">
          <button className="btn btn-outline" type="button" onClick={onClose}>Đóng</button>
          {!isLocked ? (
            <>
              <button className="btn btn-danger" type="button" onClick={onReject} disabled={statusUpdating}>Từ chối</button>
              <button className="btn btn-primary" type="button" onClick={onApprove} disabled={statusUpdating}>
                <i className="fa-solid fa-check" /> Duyệt hợp lệ
              </button>
            </>
          ) : null}
        </div>
      </aside>
    </>
  )
}

AdminReliefRequestDetailPanel.propTypes = {
  open: PropTypes.bool.isRequired,
  detail: PropTypes.shape({
    code: PropTypes.string,
    status: PropTypes.string,
    title: PropTypes.string,
    description: PropTypes.string,
    severity: PropTypes.string,
    requesterName: PropTypes.string,
    contactPhone: PropTypes.string,
    senderType: PropTypes.string,
    addressText: PropTypes.string,
    affectedPeople: PropTypes.number,
    needs: PropTypes.arrayOf(PropTypes.shape({
      id: PropTypes.string,
      kind: PropTypes.string,
      name: PropTypes.string,
      qty: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
      amount: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
      unit: PropTypes.string,
    })),
  }),
  statusUpdating: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onApprove: PropTypes.func.isRequired,
  onReject: PropTypes.func.isRequired,
}

AdminReliefRequestDetailPanel.defaultProps = {
  detail: null,
}

