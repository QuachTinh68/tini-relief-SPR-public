import PropTypes from 'prop-types'
import { getReliefRequestStatusMeta } from '../../common/constants/reliefRequestStatus'
import { normalizeRequestStatus, severityLabel, statusLabel } from '../utils/requestHistoryMapper'

function safe(value) {
  return value === undefined || value === null || value === '' ? '—' : value
}

function formatDate(value) {
  if (!value) return '—'
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return '—'
  return parsed.toLocaleString('vi-VN')
}

function resolveSenderType(value) {
  return String(value || '').toLowerCase() === 'organization' ? 'Tổ chức' : 'Cá nhân'
}

function resolveDisplayLevel(value) {
  const map = { public: 'Công khai yêu cầu', limited: 'Giới hạn thông tin nhạy cảm', private: 'Riêng tư' }
  return map[String(value || '').toLowerCase()] || '—'
}

export default function RequestDetailContent({ detail, onSupplement, onOpenCampaign }) {
  const needs = Array.isArray(detail.needs) ? detail.needs : []
  const images = detail.evidence?.imageNames || []
  const docs = detail.evidence?.docNames || []
  const normalizedStatus = normalizeRequestStatus(detail.status)
  const statusMeta = getReliefRequestStatusMeta(normalizedStatus)

  return (
    <section className="rd-layout rd-grid-layout">
      <div className="rd-main-column">
        <div className="rd-review-block rd-card">
          <h3>Mô tả tình huống</h3>
          <p className="rd-detail-description">{safe(detail.description)}</p>
        </div>

        <div className="rd-review-block rd-card">
          <h3>Nhu cầu cứu trợ</h3>
          {needs.length ? needs.map((need) => {
            const qty = need.kind === 'CASH'
              ? `${Number(need.amount || 0).toLocaleString('vi-VN')} VNĐ`
              : `${need.qty || need.amount || 0} ${need.unit || ''}`
            return (
              <div className="rd-review-line" key={`${need.id || need.name}-${qty}`}>
                <span>{need.kind || 'N/A'} · {need.name || 'Hạng mục'}</span>
                <strong>{qty}</strong>
              </div>
            )
          }) : <div className="rd-notice">Chưa có hạng mục nhu cầu.</div>}
        </div>

        <div className="rd-review-block rd-card">
          <h3>Minh chứng</h3>
          <div className="rd-review-line"><span>Ảnh</span><strong>{images.length ? images.join(', ') : 'Không có'}</strong></div>
          <div className="rd-review-line"><span>Tài liệu</span><strong>{docs.length ? docs.join(', ') : 'Không có'}</strong></div>
          <div className="rd-review-line"><span>Ghi chú</span><strong>{safe(detail.evidence?.note)}</strong></div>
        </div>

        {detail.adminRequest ? (
          <div className="rd-review-block rd-card">
            <h3>Yêu cầu từ hệ thống</h3>
            <div className="rd-notice">{detail.adminRequest}</div>
          </div>
        ) : null}
      </div>

      <div className="rd-side-column">
        <div className="rd-review-block rd-card">
          <h3>Trạng thái & Mức độ</h3>
          <div className="rd-review-line"><span>Tiêu đề</span><strong>{safe(detail.title)}</strong></div>
          <div className="rd-review-line"><span>Trạng thái</span><strong>{statusLabel(detail.status)}</strong></div>
          <div className="rd-review-line"><span>Mức độ</span><strong>{severityLabel(detail.severity)}</strong></div>
          <div className="rd-review-line"><span>Mã YC</span><strong>{safe(detail.code)}</strong></div>
          <div className="rd-review-line"><span>Cập nhật</span><strong>{formatDate(detail.updatedAt || detail.createdAt)}</strong></div>
          <div className="rd-inline">
            <span className={`rd-badge urgency ${String(detail.severity || '').toLowerCase()}`}>{severityLabel(detail.severity)}</span>
            <span className={`rd-badge status ${statusMeta.badgeClass}`}>{statusLabel(normalizedStatus)}</span>
          </div>
        </div>

        <div className="rd-review-block rd-card">
          <h3>Người liên hệ</h3>
          <div className="rd-review-line"><span>Loại người gửi</span><strong>{resolveSenderType(detail.senderType)}</strong></div>
          <div className="rd-review-line"><span>Họ tên</span><strong>{safe(detail.contactName)}</strong></div>
          <div className="rd-review-line"><span>SĐT</span><strong>{safe(detail.contactPhone)}</strong></div>
          <div className="rd-review-line"><span>Email</span><strong>{safe(detail.contactEmail)}</strong></div>
          <div className="rd-review-line"><span>Mức công khai</span><strong>{resolveDisplayLevel(detail.displayLevel)}</strong></div>
        </div>

        <div className="rd-actions">
          {normalizedStatus === 'NEED_MORE_INFO' ? (
            <button className="rd-btn rd-btn-light" type="button" onClick={onSupplement}>
              <i className="fa-solid fa-pen" /> Bổ sung thông tin
            </button>
          ) : null}
          {detail.campaignId ? (
            <button className="rd-btn rd-btn-light" type="button" onClick={onOpenCampaign}>
              <i className="fa-solid fa-link" /> Xem chiến dịch liên kết
            </button>
          ) : null}
        </div>
      </div>
    </section>
  )
}

RequestDetailContent.propTypes = {
  detail: PropTypes.object.isRequired,
  onSupplement: PropTypes.func.isRequired,
  onOpenCampaign: PropTypes.func.isRequired,
}

