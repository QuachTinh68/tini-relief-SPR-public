import PropTypes from 'prop-types'

import { RELIEF_REQUEST_STATUS } from '../../../../common/constants/reliefRequestStatus'
import { formatDateTime } from '../../utils/adminReliefRequestUtils'
import { dupRiskLabel, labelDisplayLevel, labelIncidentType } from '../../utils/adminRequestLabels'

export default function AdminReliefRequestDetailSideColumn({
  detail,
  decision,
  onDecisionChange,
  onApplyDecision,
  onConvertCampaign,
  onAssignClick,
  onRequestMoreClick,
  onCloseClick,
  onRejectClick,
}) {
  return (
    <div>
      <div className="arm-review-block">
        <h3>Kết luận hồ sơ</h3>
        <div className="arm-field">
          <label htmlFor="arm-dec">Quyết định</label>
          <select
            id="arm-dec"
            value={decision.statusCode}
            onChange={(e) => onDecisionChange({ statusCode: e.target.value })}
          >
            <option value="">Chọn quyết định</option>
            <option value={RELIEF_REQUEST_STATUS.VERIFIED}>Chấp nhận hợp lệ</option>
            <option value={RELIEF_REQUEST_STATUS.NEED_MORE_INFO}>Yêu cầu bổ sung</option>
            <option value={RELIEF_REQUEST_STATUS.REJECTED}>Từ chối</option>
            <option value={RELIEF_REQUEST_STATUS.CLOSED}>Đóng hồ sơ</option>
          </select>
        </div>
        <div className="arm-field" style={{ marginTop: 10 }}>
          <label htmlFor="arm-dec-note">Lý do / ghi chú quyết định</label>
          <textarea
            id="arm-dec-note"
            value={decision.reason}
            onChange={(e) => onDecisionChange({ reason: e.target.value })}
            placeholder="Nội dung kết luận, yêu cầu bổ sung hoặc lý do từ chối..."
          />
        </div>
        <div className="arm-field" style={{ marginTop: 10 }}>
          <label htmlFor="arm-deadline">Hạn bổ sung (nếu có)</label>
          <input
            id="arm-deadline"
            type="date"
            value={decision.deadline}
            onChange={(e) => onDecisionChange({ deadline: e.target.value })}
          />
        </div>
        <div className="arm-decision-actions">
          <button type="button" className="btn btn-warn-outline" onClick={onApplyDecision}>
            Áp dụng kết luận
          </button>
          <button type="button" className="btn btn-primary" onClick={onConvertCampaign}>
            Chuyển thành chiến dịch
          </button>
        </div>
      </div>

      <div className="arm-review-block">
        <h3>Kiểm tra trùng lặp</h3>
        <div className="arm-review-line">
          <span>Normalized address</span>
          <strong>{detail?.normalizedAddress || '—'}</strong>
        </div>
        <div className="arm-review-line">
          <span>Location hash</span>
          <strong>{detail?.locationHash || '—'}</strong>
        </div>
        <div className="arm-review-line">
          <span>Rủi ro</span>
          <strong>{dupRiskLabel(detail?.duplicateRisk)}</strong>
        </div>
        <div style={{ marginTop: 12 }}>
          {(detail?.duplicateCandidates || []).length ? (
            (detail.duplicateCandidates || []).map((c) => (
              <div key={c.id} className="arm-candidate-item">
                <strong>
                  {c.code} · {c.title}
                </strong>
                <div className="arm-muted">{c.addressText}</div>
                <div className="arm-small-note">Mức tương tự: {c.similarityScore}%</div>
              </div>
            ))
          ) : (
            <div className="arm-small-note">Không có ứng viên trùng đáng chú ý.</div>
          )}
        </div>
      </div>

      <div className="arm-review-block">
        <h3>Tác vụ nhanh</h3>
        <div className="arm-quick-actions">
          <button type="button" className="btn btn-light" onClick={onAssignClick}>
            Phân công xác minh
          </button>
          <button type="button" className="btn btn-light" onClick={onRequestMoreClick}>
            Yêu cầu bổ sung
          </button>
          <button type="button" className="btn btn-light" onClick={onCloseClick}>
            Đóng hồ sơ
          </button>
          <button type="button" className="btn btn-danger" onClick={onRejectClick}>
            Từ chối
          </button>
        </div>
      </div>

      <div className="arm-review-block">
        <h3>Thông tin vận hành</h3>
        <div className="arm-review-line">
          <span>Display level</span>
          <strong>{labelDisplayLevel(detail?.displayLevel)}</strong>
        </div>
        <div className="arm-review-line">
          <span>Loại tình huống</span>
          <strong>{labelIncidentType(detail?.incidentType)}</strong>
        </div>
        <div className="arm-review-line">
          <span>Deadline</span>
          <strong>—</strong>
        </div>
        <div className="arm-review-line">
          <span>Cập nhật gần nhất</span>
          <strong>{formatDateTime(detail?.updatedAt)}</strong>
        </div>
      </div>
    </div>
  )
}

AdminReliefRequestDetailSideColumn.propTypes = {
  detail: PropTypes.object.isRequired,
  decision: PropTypes.shape({
    statusCode: PropTypes.string,
    reason: PropTypes.string,
    deadline: PropTypes.string,
  }).isRequired,
  onDecisionChange: PropTypes.func.isRequired,
  onApplyDecision: PropTypes.func.isRequired,
  onConvertCampaign: PropTypes.func.isRequired,
  onAssignClick: PropTypes.func.isRequired,
  onRequestMoreClick: PropTypes.func.isRequired,
  onCloseClick: PropTypes.func.isRequired,
  onRejectClick: PropTypes.func.isRequired,
}
