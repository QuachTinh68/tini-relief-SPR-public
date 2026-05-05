import { useEffect, useMemo, useState } from 'react'
import PropTypes from 'prop-types'

import { RELIEF_REQUEST_STATUS } from '../../../../common/constants/reliefRequestStatus'
import { dupRiskLabel } from '../../utils/adminRequestLabels'

export default function AdminReliefRequestDetailSideColumn({
  detail,
  decision,
  onDecisionChange,
  onApplyDecision,
  convertCampaignDisabled = false,
  convertCampaignPending = false,
  convertCampaignHint = '',
  onConvertCampaign,
}) {
  const [postApplyOpen, setPostApplyOpen] = useState(false)
  const [applying, setApplying] = useState(false)
  const [convertPendingLocal, setConvertPendingLocal] = useState(false)

  const decisionLabel = useMemo(() => {
    const code = String(decision.statusCode || '').trim()
    if (!code) return 'Chưa chọn'
    if (code === RELIEF_REQUEST_STATUS.VERIFIED) return 'Chấp nhận hợp lệ'
    if (code === RELIEF_REQUEST_STATUS.NEED_MORE_INFO) return 'Yêu cầu bổ sung'
    if (code === RELIEF_REQUEST_STATUS.REJECTED) return 'Từ chối'
    if (code === RELIEF_REQUEST_STATUS.CLOSED) return 'Đóng hồ sơ'
    return code
  }, [decision.statusCode])

  const canShowConvertInPopup = String(decision.statusCode || '') === RELIEF_REQUEST_STATUS.VERIFIED

  const requestCode = detail?.code || '—'
  const requestAddress = detail?.addressText || '—'

  function closePostApplyPopup() {
    if (applying || convertCampaignPending || convertPendingLocal) return
    setPostApplyOpen(false)
  }

  async function handleApplyDecisionClick() {
    if (applying || convertCampaignPending || convertPendingLocal) return
    setApplying(true)
    try {
      await Promise.resolve(onApplyDecision?.())
      // Nếu chấp nhận hợp lệ, mở popup để chuyển chiến dịch ngay sau đó.
      if (canShowConvertInPopup) {
        setPostApplyOpen(true)
      }
    } finally {
      setApplying(false)
    }
  }

  async function handleConvertClick() {
    if (convertCampaignDisabled || applying || convertCampaignPending || convertPendingLocal) return
    setConvertPendingLocal(true)
    try {
      await Promise.resolve(onConvertCampaign?.())
      setPostApplyOpen(false)
    } finally {
      setConvertPendingLocal(false)
    }
  }

  useEffect(() => {
    if (!postApplyOpen) return undefined
    const onKeyDown = (e) => {
      if (e.key === 'Escape') closePostApplyPopup()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [postApplyOpen])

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
          <button type="button" className="btn btn-warn-outline" onClick={() => void handleApplyDecisionClick()} disabled={applying}>
            {applying ? 'Đang xử lý…' : 'Áp dụng kết luận'}
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={onConvertCampaign}
            disabled={convertCampaignDisabled}
          >
            {convertCampaignPending ? 'Đang tạo chiến dịch…' : 'Chuyển thành chiến dịch'}
          </button>
          {convertCampaignHint ? <p className="arm-convert-hint">{convertCampaignHint}</p> : null}
        </div>
      </div>

      {postApplyOpen ? (
        <div className="arm-confirm-backdrop" role="presentation" onClick={closePostApplyPopup}>
          <div
            className="arm-confirm-modal arm-confirm-modal--assign"
            role="dialog"
            aria-modal="true"
            aria-labelledby="arm-post-apply-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="arm-confirm-icon arm-confirm-icon--info">
              <i className="fa-solid fa-clipboard-check" aria-hidden />
            </div>
            <h3 id="arm-post-apply-title">Đã áp dụng kết luận</h3>
            <p>
              Kết luận <strong>{decisionLabel}</strong> đã được áp dụng. Bạn có muốn chuyển hồ sơ này thành chiến dịch ngay bây giờ không?
            </p>
            <div className="arm-confirm-meta">
              <div><strong>Mã yêu cầu:</strong> {requestCode}</div>
              <div><strong>Địa điểm:</strong> {requestAddress}</div>
            </div>
            <div className="arm-confirm-actions">
              <button
                type="button"
                className="btn arm-confirm-cancel-btn"
                disabled={convertCampaignPending || convertPendingLocal}
                onClick={closePostApplyPopup}
              >
                Hủy
              </button>
              <button
                type="button"
                className="btn arm-confirm-primary-btn"
                disabled={convertCampaignPending || convertPendingLocal || convertCampaignDisabled}
                onClick={() => void handleConvertClick()}
                title={convertCampaignDisabled ? convertCampaignHint : ''}
              >
                <i className={`fa-solid ${convertCampaignPending || convertPendingLocal ? 'fa-spinner fa-spin' : 'fa-bullhorn'}`} aria-hidden />{' '}
                {convertCampaignPending || convertPendingLocal ? 'Đang tạo chiến dịch…' : 'Chuyển thành chiến dịch'}
              </button>
            </div>
          </div>
        </div>
      ) : null}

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
  convertCampaignDisabled: PropTypes.bool,
  convertCampaignPending: PropTypes.bool,
  convertCampaignHint: PropTypes.string,
  onConvertCampaign: PropTypes.func.isRequired,
}
