import PropTypes from 'prop-types'
import { useNavigate } from 'react-router-dom'

import { fdt } from '../../../../features/volunteer-schedule/utils/scheduleDateUtils'
import { scheduleDirectionsUrl, scheduleMissionHref } from '../../../../features/volunteer-schedule/utils/scheduleNavigate'
import { STATUS_LABELS, isCampaignScheduleUi } from '../../../../features/volunteer-schedule/utils/scheduleLabels'

const ACTION_TASK_TYPES = new Set(['FIELD_VERIFY', 'RECEIPT', 'FIELD_REPORT', 'RETURN_HANDOVER'])

export default function VolunteerScheduleDetailModal({ event, onClose, onStart, onSubmit, busy }) {
  const navigate = useNavigate()
  if (!event) return null

  const canMutate = ACTION_TASK_TYPES.has(event.taskType)
  const uiUpper = String(event.uiType || '').toUpperCase()
  const isCampaign =
    String(event.taskType || '').toUpperCase() === 'CAMPAIGN' || isCampaignScheduleUi(event.uiType)
  const isCampaignManage = uiUpper === 'CAMPAIGN_MANAGE'
  const st = String(event.status || '').toUpperCase()
  const startDisabled = busy || ['IN_PROGRESS', 'DONE', 'SUBMITTED'].includes(st)
  const submitDisabled = busy || ['DONE', 'SUBMITTED', 'ASSIGNED'].includes(st)

  const openMission = () => {
    scheduleMissionHref(event, navigate)
    onClose()
  }

  const directions = () => {
    window.open(scheduleDirectionsUrl(event), '_blank', 'noopener,noreferrer')
  }

  return (
    <div className="vsc-modalbg show" onClick={onClose} role="presentation">
      <div className="vsc-modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <h3>{event.title}</h3>
        <p className="vsc-muted">{STATUS_LABELS[event.status] || event.status}</p>
        <div className="vsc-grid2">
          <div className="vsc-info">
            <span>Deadline / khung giờ</span>
            <strong>
              {fdt(event.startAt)} — {fdt(event.endAt)}
            </strong>
          </div>
          {!isCampaign ? (
            <div className="vsc-info">
              <span>Chiến dịch / nguồn</span>
              <strong>{event.campaignName || '—'}</strong>
            </div>
          ) : null}
          <div className="vsc-info">
            <span>Địa điểm</span>
            <strong>{event.location || '—'}</strong>
          </div>
          <div className="vsc-info">
            <span>Liên hệ</span>
            <strong>{event.contact || '—'}</strong>
          </div>
          <div className="vsc-info" style={{ gridColumn: '1 / -1' }}>
            <span>Ghi chú Admin / nội dung</span>
            <strong style={{ fontWeight: 600, whiteSpace: 'pre-wrap' }}>{event.adminNote || '—'}</strong>
          </div>
          <div className="vsc-info" style={{ gridColumn: '1 / -1' }}>
            <span>Minh chứng cần có</span>
            <strong>
              {(event.requiredEvidence || []).length ? (
                <ul style={{ margin: '8px 0 0', paddingLeft: 18 }}>
                  {event.requiredEvidence.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
              ) : (
                '—'
              )}
            </strong>
          </div>
        </div>
        <div className="vsc-foot">
          <button type="button" className="vsc-btn vsc-btn-light" onClick={onClose}>
            Đóng
          </button>
          {canMutate ? (
            <button type="button" className="vsc-btn vsc-btn-light" disabled={startDisabled} onClick={() => onStart(event.id)}>
              Bắt đầu
            </button>
          ) : null}
          <button type="button" className="vsc-btn vsc-btn-light" onClick={directions}>
            Chỉ đường
          </button>
          <button type="button" className="vsc-btn vsc-btn-primary" onClick={openMission}>
            {isCampaign ? (isCampaignManage ? 'Mở chiến dịch (điều phối)' : 'Mở chiến dịch được giao') : 'Mở nghiệp vụ'}
          </button>
          {canMutate ? (
            <button type="button" className="vsc-btn vsc-btn-primary" disabled={submitDisabled} onClick={() => onSubmit(event.id)}>
              Gửi Admin
            </button>
          ) : null}
        </div>
      </div>
    </div>
  )
}

VolunteerScheduleDetailModal.propTypes = {
  event: PropTypes.object.isRequired,
  onClose: PropTypes.func.isRequired,
  onStart: PropTypes.func.isRequired,
  onSubmit: PropTypes.func.isRequired,
  busy: PropTypes.bool.isRequired,
}
