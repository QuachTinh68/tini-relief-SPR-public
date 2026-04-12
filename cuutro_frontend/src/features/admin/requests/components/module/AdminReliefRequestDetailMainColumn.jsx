import PropTypes from 'prop-types'

import { getReliefRequestStatusMeta } from '../../../../common/constants/reliefRequestStatus'
import { formatDateTime, severityMeta } from '../../utils/adminReliefRequestUtils'
import {
  armDupBadgeClass,
  armStatusBadgeClass,
  armUrgencyBadgeClass,
  labelSenderType,
} from '../../utils/adminRequestLabels'

function formatNeed(need) {
  if (need.kind === 'CASH') {
    return `${Number(need.amount || 0).toLocaleString('vi-VN')} VNĐ`
  }
  return `${need.qty || need.amount || 0} ${need.unit || ''}`.trim()
}

export default function AdminReliefRequestDetailMainColumn({
  detail,
  verification,
  onVerificationChange,
  onSaveVerification,
  onMarkVerifying,
  onMarkVerified,
}) {
  const st = getReliefRequestStatusMeta(detail?.status)
  const ur = severityMeta(detail?.severity)
  const households = detail?.households != null ? String(detail.households) : '—'

  return (
    <div>
      <div className="arm-review-block">
        <div className="arm-section-head">
          <div>
            <h2>{detail?.title || '—'}</h2>
            <div className="arm-small-note">{detail?.code || '—'}</div>
          </div>
          <div className="arm-inline">
            <span className={`arm-badge ${armUrgencyBadgeClass(detail?.severity)}`}>{ur.label}</span>
            <span className={`arm-badge ${armStatusBadgeClass(detail?.status)}`}>{st.label}</span>
            <span className={`arm-badge ${armDupBadgeClass(detail?.duplicateRisk)}`}>
              Trùng: {detail?.duplicateRisk || 'LOW'}
            </span>
          </div>
        </div>
        <div className="arm-grid-3">
          <div className="arm-info-box">
            <span className="arm-info-label">
              <i className="fa-solid fa-user" aria-hidden />
              Người liên hệ
            </span>
            <strong>{detail?.requesterName || '—'}</strong>
          </div>
          <div className="arm-info-box">
            <span className="arm-info-label">
              <i className="fa-solid fa-phone" aria-hidden />
              Số điện thoại
            </span>
            <strong>{detail?.contactPhone || '—'}</strong>
          </div>
          <div className="arm-info-box">
            <span className="arm-info-label">
              <i className="fa-solid fa-envelope" aria-hidden />
              Email
            </span>
            <strong>{detail?.contactEmail || '—'}</strong>
          </div>
          <div className="arm-info-box">
            <span className="arm-info-label">
              <i className="fa-solid fa-location-dot" aria-hidden />
              Địa bàn
            </span>
            <strong>{detail?.addressText || '—'}</strong>
          </div>
          <div className="arm-info-box">
            <span className="arm-info-label">
              <i className="fa-solid fa-users" aria-hidden />
              Ảnh hưởng
            </span>
            <strong>
              {detail?.affectedPeople ?? 0} người / {households} hộ
            </strong>
          </div>
          <div className="arm-info-box">
            <span className="arm-info-label">
              <i className="fa-solid fa-user-tag" aria-hidden />
              Nguồn gửi
            </span>
            <strong>{labelSenderType(detail?.senderType)}</strong>
          </div>
        </div>
      </div>

      <div className="arm-review-block">
        <h3>Mô tả tình huống</h3>
        <div className="arm-notice">{detail?.description || '—'}</div>
      </div>

      <div className="arm-review-block">
        <h3>Nhu cầu sơ bộ</h3>
        {(detail?.needs || []).length ? (
          (detail.needs || []).map((n) => (
            <div key={n.id || `${n.kind}-${n.name}`} className="arm-need-item">
              <strong>
                {n.kind} · {n.name}
              </strong>
              <div className="arm-muted">{formatNeed(n)}</div>
              <div className="arm-small-note">{n.note || 'Không có ghi chú'}</div>
            </div>
          ))
        ) : (
          <div className="arm-small-note">Chưa có nhu cầu.</div>
        )}
      </div>

      <div className="arm-review-block">
        <h3>Minh chứng & hồ sơ đính kèm</h3>
        {(detail?.evidence || []).length ? (
          (detail.evidence || []).map((f) => (
            <div key={f.id || f.fileUrl} className="arm-evidence-item">
              <strong>{f.fileName || f.fileUrl}</strong>
              <div className="arm-small-note">Loại tệp: {f.mimeType || '—'}</div>
            </div>
          ))
        ) : (
          <div className="arm-notice">Chưa có minh chứng đính kèm.</div>
        )}
      </div>

      <div className="arm-review-block">
        <h3>Kết quả xác minh</h3>
        <div className="arm-grid-3" style={{ marginBottom: 12 }}>
          <div className="arm-field">
            <label htmlFor="arm-vol">Volunteer phụ trách (UUID)</label>
            <input
              id="arm-vol"
              value={verification.assignedUserId}
              onChange={(e) => onVerificationChange({ assignedUserId: e.target.value })}
              placeholder="UUID người được giao"
            />
          </div>
          <div className="arm-field">
            <label htmlFor="arm-auth">Đầu mối địa phương</label>
            <input
              id="arm-auth"
              value={verification.authorityContact}
              onChange={(e) => onVerificationChange({ authorityContact: e.target.value })}
              placeholder="Ông/Bà..., số điện thoại"
            />
          </div>
          <div className="arm-field">
            <label htmlFor="arm-vs">Trạng thái xác minh</label>
            <select
              id="arm-vs"
              value={verification.verifyStatus}
              onChange={(e) => onVerificationChange({ verifyStatus: e.target.value })}
            >
              <option value="NOT_STARTED">Chưa bắt đầu</option>
              <option value="IN_FIELD">Đang đi hiện trường</option>
              <option value="WAITING_MORE_INFO">Chờ bổ sung</option>
              <option value="VERIFIED">Đã xác minh</option>
              <option value="REJECTED">Không đạt</option>
            </select>
          </div>
        </div>
        <div className="arm-field">
          <label htmlFor="arm-vn">Ghi chú xác minh</label>
          <textarea
            id="arm-vn"
            value={verification.verifyNote}
            onChange={(e) => onVerificationChange({ verifyNote: e.target.value })}
            placeholder="Mô tả mức độ thiệt hại, số hộ, nguồn xác minh, kiến nghị hỗ trợ..."
          />
        </div>
        <div className="arm-action-group" style={{ marginTop: 12 }}>
          <button type="button" className="btn btn-light" onClick={onSaveVerification}>
            Lưu xác minh
          </button>
          <button type="button" className="btn btn-light" onClick={onMarkVerifying}>
            Đặt đang xác minh
          </button>
          <button type="button" className="btn btn-light" onClick={onMarkVerified}>
            Đánh dấu đã xác minh
          </button>
        </div>
      </div>

      <details className="arm-review-block arm-audit-details">
        <summary className="arm-audit-summary">
          <span style={{ flex: 1, minWidth: 0, textAlign: 'left' }}>
            <span className="arm-audit-title">Lịch sử xử lý</span>
            <span className="arm-audit-sub">Audit log — bấm để mở / đóng danh sách sự kiện.</span>
          </span>
          <span className="arm-audit-chevron" aria-hidden>
            ▼
          </span>
        </summary>
        <div className="arm-audit-body">
          {(detail?.auditLog || []).length ? (
            (detail.auditLog || []).map((a) => (
              <div key={`${a.atTime}-${a.action}`} className="arm-timeline-item">
                <strong>{a.title || a.action}</strong>
                <div className="arm-small-note">{formatDateTime(a.atTime)}</div>
                <div className="arm-muted">{a.note || '—'}</div>
              </div>
            ))
          ) : (
            <div className="arm-small-note">Chưa có bản ghi audit_log cho hồ sơ này.</div>
          )}
        </div>
      </details>
    </div>
  )
}

AdminReliefRequestDetailMainColumn.propTypes = {
  detail: PropTypes.object.isRequired,
  verification: PropTypes.shape({
    assignedUserId: PropTypes.string,
    authorityContact: PropTypes.string,
    verifyStatus: PropTypes.string,
    verifyNote: PropTypes.string,
  }).isRequired,
  onVerificationChange: PropTypes.func.isRequired,
  onSaveVerification: PropTypes.func.isRequired,
  onMarkVerifying: PropTypes.func.isRequired,
  onMarkVerified: PropTypes.func.isRequired,
}
