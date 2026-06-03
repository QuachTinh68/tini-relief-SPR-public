import { useEffect, useMemo, useState } from 'react'
import PropTypes from 'prop-types'
import { SKILL_LABELS, SKILL_OPTIONS } from '../../../../history/admin-users/utils/adminUsersUi'

function toVietnameseAvailability(code) {
  const key = String(code || '').toUpperCase()
  if (key === 'AVAILABLE') return 'Sẵn sàng'
  if (key === 'ON_MISSION') return 'Đang làm nhiệm vụ'
  if (key === 'BUSY') return 'Đang bận'
  if (key === 'SUSPENDED') return 'Tạm khóa'
  if (key === 'OFFLINE') return 'Ngoại tuyến'
  if (key === 'ACTIVE') return 'Đang hoạt động'
  return key || 'N/A'
}

function toVietnameseVerified(code) {
  const key = String(code || '').toUpperCase()
  if (key === 'VERIFIED') return 'Đã xác minh'
  if (key === 'PENDING') return 'Chờ xác minh'
  if (key === 'NEED_MORE_INFO') return 'Cần bổ sung'
  if (key === 'REJECTED') return 'Từ chối'
  if (key === 'NONE') return 'Chưa có hồ sơ'
  return key || 'N/A'
}

function priorityLabel(code) {
  const key = String(code || '').toUpperCase()
  if (key === 'LOW') return 'Thấp'
  if (key === 'MEDIUM') return 'Trung bình'
  if (key === 'HIGH') return 'Cao'
  if (key === 'CRITICAL') return 'Khẩn cấp'
  return key || '—'
}

function verifyStatusBadgeMeta(code) {
  const key = String(code || '').toUpperCase()
  const map = {
    NOT_STARTED: { label: 'Chưa bắt đầu', tone: 'muted' },
    IN_FIELD: { label: 'Đang đi hiện trường', tone: 'info' },
    WAITING_MORE_INFO: { label: 'Chờ bổ sung', tone: 'warn' },
    VERIFIED: { label: 'Đã xác minh', tone: 'ok' },
    REJECTED: { label: 'Không đạt', tone: 'bad' },
    ASSIGNED: { label: 'Đã giao việc', tone: 'info' },
    SUBMITTED: { label: 'Đã gửi báo cáo', tone: 'info' },
  }
  return map[key] || { label: key || '—', tone: 'muted' }
}

function formatDueAtDisplay(value) {
  if (!value) return '—'
  const dt = new Date(value)
  if (Number.isNaN(dt.getTime())) return String(value)
  return dt.toLocaleString('vi-VN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function volunteerOptionLabel(v, idx) {
  const lines = [
    `${idx + 1}. ${v.fullName || '—'}`,
    `${toVietnameseAvailability(v.availableStatus)} · ${toVietnameseVerified(v.verifiedStatus)}${v.areaNote ? ` · ${v.areaNote}` : ''}`,
  ]
  if (v.distanceKm != null) lines.push(`Cách điểm yêu cầu: ${Number(v.distanceKm).toFixed(1)}km`)
  if (v.skillsNote) lines.push(`Kỹ năng: ${v.skillsNote}`)
  lines.push(`Mở: ${v.openTaskCount || 0} · Quá hạn: ${v.overdueTaskCount || 0}`)
  if (!v.selectable) lines.push('Không thể giao trực tiếp')
  return lines.join(' | ')
}

const VOL_CHECKLIST_ORDER = [
  ['contactedRequester', 'Liên hệ người gửi'],
  ['contactedAuthority', 'Liên hệ địa phương'],
  ['locationVerified', 'Xác minh vị trí'],
  ['evidenceEnough', 'Minh chứng đủ dùng'],
  ['needsQuantified', 'Nhu cầu định lượng'],
  ['duplicateChecked', 'Kiểm tra trùng lặp'],
  ['safetyChecked', 'Đánh giá an toàn'],
]

const RECOMMENDATION_LABELS = {
  '': 'Chưa kết luận',
  READY_TO_OPEN: 'Đủ điều kiện mở chiến dịch',
  NEED_MORE_INFO: 'Cần bổ sung thông tin',
  DUPLICATE: 'Có khả năng trùng',
  SAFETY_RISK: 'Rủi ro an toàn',
  REJECT: 'Không đạt điều kiện',
}

const PRELIMINARY_LABELS = {
  ...RECOMMENDATION_LABELS,
  NEED_MORE_INFO: 'Cần bổ sung',
}

const FIELD_STATUS_LABELS = {
  NOT_VISITED: 'Chưa đến hiện trường',
  EN_ROUTE: 'Đang đến hiện trường',
  ON_SITE: 'Đã đến hiện trường',
  LEFT: 'Đã rời hiện trường',
}

function recommendationLabel(code) {
  const k = String(code || '').trim()
  return RECOMMENDATION_LABELS[k] || (k ? k : RECOMMENDATION_LABELS[''])
}

function preliminaryLabel(code) {
  const k = String(code || '').trim()
  return PRELIMINARY_LABELS[k] || (k ? k : '—')
}

function fieldStatusLabel(code) {
  const k = String(code || '').trim().toUpperCase()
  return FIELD_STATUS_LABELS[k] || (k ? k : '—')
}

function formatVolunteerSubmittedAt(iso) {
  if (!iso) return '—'
  const dt = new Date(iso)
  if (Number.isNaN(dt.getTime())) return String(iso)
  return dt.toLocaleString('vi-VN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function classifyEvidenceBuckets(evidence) {
  const list = Array.isArray(evidence) ? evidence : []
  let images = 0
  let videos = 0
  let docs = 0
  for (const ev of list) {
    const mime = String(ev?.mimeType || '').toLowerCase()
    if (mime.startsWith('image/')) images += 1
    else if (mime.startsWith('video/')) videos += 1
    else docs += 1
  }
  return { images, videos, docs, total: list.length }
}

function checklistRowsMerged(verification) {
  const map = new Map((verification.volunteerChecklist || []).map((x) => [String(x.code || ''), x.done]))
  return VOL_CHECKLIST_ORDER.map(([code, label]) => ({
    code,
    label,
    done: map.has(code) ? map.get(code) : null,
  }))
}

function checklistProgressLabel(verification) {
  const done = verification.checklistDone
  const total = verification.checklistTotal
  if (done != null && total != null && Number(total) > 0) {
    return `${done}/${total} mục hoàn tất`
  }
  const rows = checklistRowsMerged(verification)
  const scored = rows.filter((r) => r.done !== null)
  if (scored.length === 0) return null
  const ok = scored.filter((r) => r.done === true).length
  return `${ok}/${rows.length} mục hoàn tất`
}

export default function AdminReliefRequestVerificationBlock({
  verification,
  assignedVolunteerDisplay = '',
  assignmentCommitted = false,
  volunteerOptions = [],
  volunteersLoadState = 'success',
  assignmentSavePending = false,
  allowUnassignVolunteer = true,
  unassignPending = false,
  requestCode = '',
  requestAddress = '',
  onVerificationChange,
  onRevertAssignmentFields,
  onSaveAssignmentUpdate,
  onAssignVolunteer,
  onUnassignVolunteer,
  requestEvidence = [],
}) {
  const [keyword, setKeyword] = useState('')
  const [availabilityFilter, setAvailabilityFilter] = useState('ALL')
  const [verifiedFilter, setVerifiedFilter] = useState('ALL')
  const [skillFilter, setSkillFilter] = useState('ALL')
  const [assignmentEditUnlocked, setAssignmentEditUnlocked] = useState(false)
  const [unassignConfirmOpen, setUnassignConfirmOpen] = useState(false)
  const [assignConfirmOpen, setAssignConfirmOpen] = useState(false)
  const [assignPending, setAssignPending] = useState(false)
  const [toast, setToast] = useState(null)

  const assigned = String(verification.assignedUserId || '').trim()
  const hasAssignedInList =
    !assigned || volunteerOptions.some((o) => String(o.id) === assigned)

  const filteredVolunteerOptions = useMemo(() => {
    const q = keyword.trim().toLowerCase()
    return volunteerOptions.filter((v) => {
      if (availabilityFilter !== 'ALL' && String(v.availableStatus || '') !== availabilityFilter) {
        return false
      }
      if (verifiedFilter === 'VERIFIED_ONLY' && String(v.verifiedStatus || '') !== 'VERIFIED') {
        return false
      }
      if (skillFilter !== 'ALL') {
        const codes = Array.isArray(v.skillsCodes)
          ? v.skillsCodes.map((c) => String(c).toUpperCase())
          : []
        if (codes.length > 0) {
          if (!codes.includes(skillFilter)) return false
        } else {
          const note = String(v.skillsNote || '').toLowerCase()
          const label = String(SKILL_LABELS[skillFilter] || '').toLowerCase()
          const code = skillFilter.toLowerCase()
          if (!note.includes(code) && (!label || !note.includes(label))) return false
        }
      }
      if (!q) return true
      const haystack = [
        v.fullName,
        v.phone,
        v.areaNote,
        v.skillsNote,
        v.availableStatus,
        v.verifiedStatus,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
      return haystack.includes(q)
    })
  }, [availabilityFilter, keyword, skillFilter, verifiedFilter, volunteerOptions])

  const recommendedVolunteers = useMemo(
    () =>
      [...filteredVolunteerOptions]
        .filter((v) => v.selectable)
        .sort((a, b) => Number(b.matchScore || 0) - Number(a.matchScore || 0))
        .slice(0, 3),
    [filteredVolunteerOptions],
  )

  const selectedVolunteer = volunteerOptions.find((o) => String(o.id) === assigned) || null

  const volunteerDisplayName =
    selectedVolunteer?.fullName || assignedVolunteerDisplay || (assigned ? `ID ${assigned}` : '—')

  /* Chưa giao: luôn chỉnh được; đã giao: chỉ khi bấm «Cập nhật yêu cầu» */
  const assignmentInteractive = !assignmentCommitted || assignmentEditUnlocked

  function handleToggleAssignmentEdit() {
    if (assignmentEditUnlocked) {
      onRevertAssignmentFields?.()
      setAssignmentEditUnlocked(false)
      return
    }
    setAssignmentEditUnlocked(true)
  }

  async function handleSaveAssignmentClick() {
    try {
      await onSaveAssignmentUpdate?.()
      setAssignmentEditUnlocked(false)
    } catch {
      /* parent mutateAsync đã báo lỗi / invalidate */
    }
  }

  const hasAssignedVolunteer = Boolean(String(verification.assignedUserId || '').trim())
  const showUnassignControl = allowUnassignVolunteer && assignmentCommitted && hasAssignedVolunteer

  async function confirmUnassignVolunteer() {
    try {
      await onUnassignVolunteer?.()
      setUnassignConfirmOpen(false)
      setAssignmentEditUnlocked(false)
    } catch {
      /* parent đã báo lỗi */
    }
  }

  function openAssignConfirm() {
    if (!verification.assignedUserId) {
      const id = Date.now()
      setToast({ id, type: 'error', message: 'Vui lòng chọn tình nguyện viên.' })
      window.setTimeout(() => setToast((cur) => (cur?.id === id ? null : cur)), 2400)
      return
    }
    if (!verification.dueAt) {
      const id = Date.now()
      setToast({ id, type: 'error', message: 'Vui lòng nhập hạn xác minh.' })
      window.setTimeout(() => setToast((cur) => (cur?.id === id ? null : cur)), 2400)
      return
    }
    setAssignConfirmOpen(true)
  }

  function closeAssignConfirm() {
    if (assignPending) return
    setAssignConfirmOpen(false)
  }

  async function confirmAssignVolunteer() {
    if (assignPending) return
    setAssignPending(true)
    try {
      await onAssignVolunteer?.()
      setAssignConfirmOpen(false)
      const id = Date.now()
      setToast({ id, type: 'success', message: 'Giao nhiệm vụ thành công.' })
      window.setTimeout(() => {
        setToast((cur) => (cur?.id === id ? null : cur))
      }, 2600)
    } catch {
      const id = Date.now()
      setToast({ id, type: 'error', message: 'Không thể giao nhiệm vụ. Vui lòng thử lại.' })
      window.setTimeout(() => {
        setToast((cur) => (cur?.id === id ? null : cur))
      }, 2800)
    } finally {
      setAssignPending(false)
    }
  }

  useEffect(() => {
    if (!assignConfirmOpen) return undefined
    const onKeyDown = (e) => {
      if (e.key === 'Escape') closeAssignConfirm()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assignConfirmOpen])

  const verifyBadge = verifyStatusBadgeMeta(verification.verifyStatus)
  const evidenceBuckets = classifyEvidenceBuckets(requestEvidence)
  const checklistProgress = checklistProgressLabel(verification)
  const preliminaryDisplay =
    verification.volunteerPreliminaryConclusion?.trim()
      ? preliminaryLabel(verification.volunteerPreliminaryConclusion)
      : recommendationLabel(verification.recommendation)
  const submittedAtRaw = verification.volunteerReportSubmittedAt?.trim()

  return (
    <div className="arm-review-block arm-verification-block">
      {toast ? (
        <div className={`arm-toast ${toast.type === 'error' ? 'error' : 'success'}`} role="status" aria-live="polite">
          <i className={`fa-solid ${toast.type === 'error' ? 'fa-circle-exclamation' : 'fa-circle-check'}`} aria-hidden />
          <span>{toast.message}</span>
        </div>
      ) : null}
      <div className="arm-verification-section-head">
        <h3>Thông tin giao việc</h3>
        {assignmentCommitted ? (
          <button
            type="button"
            className="btn btn-link arm-verification-corner-btn"
            onClick={handleToggleAssignmentEdit}
          >
            {assignmentEditUnlocked ? 'Hủy chỉnh sửa' : 'Cập nhật yêu cầu'}
          </button>
        ) : null}
      </div>

      {!assignmentInteractive ? (
        <div
          className={
            showUnassignControl
              ? 'arm-assignment-readonly arm-assignment-readonly--dismissible'
              : 'arm-assignment-readonly'
          }
        >
          {showUnassignControl ? (
            <button
              type="button"
              className="arm-assignment-readonly-dismiss"
              disabled={unassignPending}
              title="Bỏ phân công"
              aria-label="Bỏ phân công tình nguyện viên"
              onClick={() => setUnassignConfirmOpen(true)}
            >
              ×
            </button>
          ) : null}
          <div className="arm-assignment-readonly-row">
            <span className="arm-assignment-readonly-label">Tình nguyện viên phụ trách</span>
            <span className="arm-assignment-readonly-value">{volunteerDisplayName}</span>
          </div>
          {selectedVolunteer?.phone ? (
            <div className="arm-assignment-readonly-row">
              <span className="arm-assignment-readonly-label">Liên hệ</span>
              <span className="arm-assignment-readonly-value">{selectedVolunteer.phone}</span>
            </div>
          ) : null}
          <div className="arm-assignment-readonly-row">
            <span className="arm-assignment-readonly-label">Hạn xác minh</span>
            <span className="arm-assignment-readonly-value">{formatDueAtDisplay(verification.dueAt)}</span>
          </div>
          <div className="arm-assignment-readonly-row">
            <span className="arm-assignment-readonly-label">Mức ưu tiên</span>
            <span className="arm-assignment-readonly-value">{priorityLabel(verification.priority)}</span>
          </div>
          <div className="arm-assignment-readonly-row arm-assignment-readonly-row-block">
            <span className="arm-assignment-readonly-label">Ghi chú giao việc</span>
            <span className="arm-assignment-readonly-value arm-assignment-readonly-multiline">
              {verification.assignmentNote?.trim() ? verification.assignmentNote : '—'}
            </span>
          </div>
          <div className="arm-assignment-readonly-row arm-assignment-readonly-row-block">
            <span className="arm-assignment-readonly-label">Cảnh báo an toàn</span>
            <span className="arm-assignment-readonly-value arm-assignment-readonly-multiline">
              {verification.safetyNote?.trim() ? verification.safetyNote : '—'}
            </span>
          </div>
        </div>
      ) : (
        <>
          <div className="arm-grid-3 arm-verification-fields arm-assign-fields">
            <div className="arm-field arm-field-full">
              <label htmlFor="arm-vol">Tình nguyện viên phụ trách *</label>
              <div className="arm-volunteer-filters">
                <input
                  type="text"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  placeholder="Tìm tên / số điện thoại / khu vực / kỹ năng"
                />
                <select
                  value={availabilityFilter}
                  onChange={(e) => setAvailabilityFilter(e.target.value)}
                  title="Lọc theo trạng thái sẵn sàng"
                >
                  <option value="ALL">Trạng thái</option>
                  <option value="AVAILABLE">Sẵn sàng</option>
                  <option value="ON_MISSION">Đang làm nhiệm vụ</option>
                  <option value="BUSY">Đang bận</option>
                  <option value="SUSPENDED">Tạm khóa</option>
                </select>
                <select
                  value={verifiedFilter}
                  onChange={(e) => setVerifiedFilter(e.target.value)}
                  title="Lọc theo xác minh hồ sơ"
                >
                  <option value="ALL">Tất cả hồ sơ</option>
                  <option value="VERIFIED_ONLY">Đã xác minh</option>
                </select>
                <select
                  value={skillFilter}
                  onChange={(e) => setSkillFilter(e.target.value)}
                  title="Lọc theo kỹ năng"
                >
                  <option value="ALL">Kỹ năng</option>
                  {SKILL_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              {recommendedVolunteers.length > 0 ? (
                <div className="arm-volunteer-recommended">
                  <strong>Gợi ý tốt nhất:</strong>{' '}
                  {recommendedVolunteers.map((v) => `${v.fullName} (${v.matchScore}/100)`).join(' · ')}
                </div>
              ) : null}
              <select
                id="arm-vol"
                value={assigned}
                onChange={(e) => onVerificationChange({ assignedUserId: e.target.value })}
                disabled={volunteersLoadState === 'pending'}
              >
                <option value="">— Chọn tình nguyện viên —</option>
                {!hasAssignedInList && assigned ? (
                  <option value={assigned}>Đã gán (không còn trong danh sách): {assigned}</option>
                ) : null}
                {filteredVolunteerOptions.map((v, idx) => (
                  <option key={v.id} value={v.id} disabled={!v.selectable}>
                    {volunteerOptionLabel(v, idx)}
                  </option>
                ))}
              </select>
              {volunteersLoadState === 'pending' ? (
                <div className="arm-small-note" style={{ marginTop: 6 }}>
                  Đang tải danh sách tình nguyện viên…
                </div>
              ) : null}
              {volunteersLoadState === 'error' ? (
                <div className="arm-small-note" style={{ marginTop: 6, color: '#b45309' }}>
                  Không tải được danh sách tình nguyện viên. Vẫn có thể giữ người đã gán nếu có.
                </div>
              ) : null}
              {volunteersLoadState === 'success' && filteredVolunteerOptions.length === 0 ? (
                <div className="arm-small-note" style={{ marginTop: 6 }}>
                  Không có volunteer phù hợp với bộ lọc hiện tại.
                </div>
              ) : null}
            </div>
            {selectedVolunteer ? (
              <div
                className={
                  showUnassignControl
                    ? 'arm-volunteer-preview arm-volunteer-preview--dismissible arm-field-full'
                    : 'arm-volunteer-preview arm-field-full'
                }
              >
                {showUnassignControl ? (
                  <button
                    type="button"
                    className="arm-volunteer-preview-dismiss"
                    disabled={unassignPending}
                    title="Bỏ phân công"
                    aria-label="Bỏ phân công tình nguyện viên"
                    onClick={() => setUnassignConfirmOpen(true)}
                  >
                    ×
                  </button>
                ) : null}
                <strong>{selectedVolunteer.fullName || '—'}</strong>
                <div className="arm-small-note">
                  {toVietnameseAvailability(selectedVolunteer.availableStatus) +
                    ' · ' +
                    toVietnameseVerified(selectedVolunteer.verifiedStatus) +
                    (selectedVolunteer.areaNote ? ` · ${selectedVolunteer.areaNote}` : '')}
                </div>
                <div className="arm-small-note">
                  {selectedVolunteer.distanceKm != null
                    ? `Cách điểm yêu cầu: ${Number(selectedVolunteer.distanceKm).toFixed(1)}km · `
                    : ''}
                  Đang mở: {selectedVolunteer.openTaskCount || 0} · Quá hạn:{' '}
                  {selectedVolunteer.overdueTaskCount || 0}
                  {selectedVolunteer.matchScore ? ` · Match: ${selectedVolunteer.matchScore}/100` : ''}
                </div>
                {selectedVolunteer.skillsNote ? (
                  <div className="arm-small-note">Kỹ năng: {selectedVolunteer.skillsNote}</div>
                ) : null}
                {!selectedVolunteer.selectable ? (
                  <div className="arm-small-note arm-warning-note">
                    Volunteer này không đạt điều kiện giao trực tiếp (SUSPENDED/chưa VERIFIED/không ACTIVE).
                  </div>
                ) : null}
              </div>
            ) : null}
            <div className="arm-field">
              <label htmlFor="arm-dueAt">Hạn xác minh *</label>
              <input
                id="arm-dueAt"
                type="datetime-local"
                value={verification.dueAt}
                onChange={(e) => onVerificationChange({ dueAt: e.target.value })}
              />
            </div>
            <div className="arm-field">
              <label htmlFor="arm-priority">Mức ưu tiên *</label>
              <select
                id="arm-priority"
                value={verification.priority}
                onChange={(e) => onVerificationChange({ priority: e.target.value })}
              >
                <option value="LOW">Thấp</option>
                <option value="MEDIUM">Trung bình</option>
                <option value="HIGH">Cao</option>
                <option value="CRITICAL">Khẩn cấp</option>
              </select>
            </div>
          </div>
          <div className="arm-grid-2 arm-verification-fields">
            <div className="arm-field">
              <label htmlFor="arm-assign-note">Ghi chú giao việc</label>
              <textarea
                id="arm-assign-note"
                value={verification.assignmentNote}
                onChange={(e) => onVerificationChange({ assignmentNote: e.target.value })}
                placeholder="Mô tả phạm vi xác minh, nội dung cần kiểm tra tại hiện trường..."
              />
            </div>
            <div className="arm-field">
              <label htmlFor="arm-safety-note">Cảnh báo an toàn</label>
              <textarea
                id="arm-safety-note"
                value={verification.safetyNote}
                onChange={(e) => onVerificationChange({ safetyNote: e.target.value })}
                placeholder="Cảnh báo nguy hiểm, lưu ý khi di chuyển, yêu cầu đi theo nhóm..."
              />
            </div>
          </div>
          <div className="arm-action-group arm-verification-actions">
            {!assignmentCommitted ? (
              <button type="button" className="btn btn-primary" onClick={openAssignConfirm}>
                Giao Volunteer xác minh
              </button>
            ) : (
              <button
                type="button"
                className="btn btn-primary"
                disabled={assignmentSavePending}
                onClick={() => void handleSaveAssignmentClick()}
              >
                Lưu cập nhật phân công
              </button>
            )}
          </div>
        </>
      )}

      <h3 className="arm-verification-results-heading">Kết quả xác minh</h3>
      {!assignmentCommitted ? (
        <div className="arm-verification-results-placeholder" role="status">
          Chưa có dữ liệu xác minh — giao việc cho tình nguyện viên để theo dõi tiến độ tại đây.
        </div>
      ) : (
        <div className="arm-vol-result-root">
          <div className="arm-vol-result-hero">
            <div className="arm-vol-result-hero-head">
              <span className="arm-vol-result-hero-icon" aria-hidden>
                <i className="fa-solid fa-user-check" />
              </span>
              <div>
                <div className="arm-vol-result-hero-title">Báo cáo từ tình nguyện viên</div>
                <div className="arm-vol-result-hero-sub">Tóm tắt trạng thái gửi báo cáo, đề xuất và checklist</div>
              </div>
            </div>
            <div className="arm-vol-result-summary" aria-label="Tóm tắt báo cáo volunteer">
              <span
                className={`arm-vol-chip ${submittedAtRaw ? 'arm-vol-chip--sent' : 'arm-vol-chip--muted'}`}
              >
                <i className={`fa-solid ${submittedAtRaw ? 'fa-circle-check' : 'fa-clock'}`} aria-hidden />
                {submittedAtRaw ? 'Đã gửi báo cáo' : 'Chưa gửi báo cáo'}
              </span>
              <span className="arm-vol-chip arm-vol-chip--time">
                <i className="fa-regular fa-calendar-days" aria-hidden />
                {formatVolunteerSubmittedAt(submittedAtRaw)}
              </span>
              <span className="arm-vol-chip arm-vol-chip--proposal">
                <i className="fa-solid fa-lightbulb" aria-hidden />
                Đề xuất: {recommendationLabel(verification.recommendation)}
              </span>
              {checklistProgress ? (
                <span className="arm-vol-chip arm-vol-chip--check">
                  <i className="fa-solid fa-list-check" aria-hidden />
                  {checklistProgress}
                </span>
              ) : (
                <span className="arm-vol-chip arm-vol-chip--muted">
                  <i className="fa-solid fa-hourglass-half" aria-hidden />
                  Checklist: chờ đồng bộ
                </span>
              )}
            </div>
          </div>

          <div className="arm-vol-result-body">
            <div className="arm-vol-result-trio">
              <div className="arm-vol-result-card arm-vol-result-card--conclusion">
                <div className="arm-vol-result-card-head">
                  <span className="arm-vol-result-card-icon" aria-hidden>
                    <i className="fa-solid fa-clipboard-check" />
                  </span>
                  <span className="arm-vol-result-card-cap">Kết luận sơ bộ</span>
                </div>
                <div className="arm-vol-result-card-body">{preliminaryDisplay}</div>
              </div>
              <div className="arm-vol-result-card arm-vol-result-card--note">
                <div className="arm-vol-section-heading">
                  <i className="fa-solid fa-message" aria-hidden />
                  Ghi chú / báo cáo từ Volunteer
                </div>
                <blockquote className="arm-vol-result-quote arm-vol-result-quote--compact">
                  {verification.verifyNote?.trim() ? verification.verifyNote : '—'}
                </blockquote>
              </div>
            </div>

            <div className="arm-vol-result-section">
              <div className="arm-vol-section-heading">
                <i className="fa-solid fa-paperclip" aria-hidden />
                Minh chứng mới từ Volunteer
              </div>
              <div className="arm-vol-evidence-panel">
                <div className="arm-vol-evidence-row">
                  {evidenceBuckets.total === 0 ? (
                    <span className="arm-vol-muted">Chưa có tệp đính kèm trên yêu cầu.</span>
                  ) : (
                    <>
                      {evidenceBuckets.images > 0 ? (
                        <span className="arm-vol-evidence-pill">Ảnh hiện trường ({evidenceBuckets.images})</span>
                      ) : null}
                      {evidenceBuckets.videos > 0 ? (
                        <span className="arm-vol-evidence-pill">Video ({evidenceBuckets.videos})</span>
                      ) : null}
                      {evidenceBuckets.docs > 0 ? (
                        <span className="arm-vol-evidence-pill">Biên bản / tài liệu ({evidenceBuckets.docs})</span>
                      ) : null}
                      <a className="arm-vol-evidence-all" href="#arm-relief-evidence-section">
                        Xem tất cả
                      </a>
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="arm-vol-result-section">
              <div className="arm-vol-section-heading">
                <i className="fa-solid fa-list-check" aria-hidden />
                Checklist
              </div>
              <ul className="arm-vol-checklist arm-vol-checklist-board">
                {checklistRowsMerged(verification).map((row) => (
                  <li key={row.code} className="arm-vol-checklist-item">
                    <span className="arm-vol-checklist-icon" aria-hidden>
                      {row.done === true ? (
                        <i className="fa-solid fa-circle-check arm-vol-check-ok" />
                      ) : row.done === false ? (
                        <i className="fa-solid fa-circle-exclamation arm-vol-check-warn" />
                      ) : (
                        <span className="arm-vol-check-pending">—</span>
                      )}
                    </span>
                    <span className="arm-vol-checklist-label">{row.label}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {unassignConfirmOpen ? (
        <div className="arm-confirm-backdrop" role="presentation" onClick={() => !unassignPending && setUnassignConfirmOpen(false)}>
          <div
            className="arm-confirm-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="arm-unassign-vol-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="arm-confirm-icon">
              <i className="fa-solid fa-user-slash" aria-hidden />
            </div>
            <h3 id="arm-unassign-vol-title">Bỏ phân công xác minh?</h3>
            <p>
              Volunteer sẽ không còn thấy yêu cầu này trong danh sách xác minh. Hành động không xóa lịch sử báo cáo đã gửi,
              nhưng admin có thể giao lại người khác sau.
            </p>
            <div className="arm-confirm-actions">
              <button
                type="button"
                className="btn arm-confirm-cancel-btn"
                disabled={unassignPending}
                onClick={() => setUnassignConfirmOpen(false)}
              >
                Hủy
              </button>
              <button
                type="button"
                className="btn arm-confirm-delete-btn"
                disabled={unassignPending}
                onClick={() => void confirmUnassignVolunteer()}
              >
                Bỏ phân công
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {assignConfirmOpen ? (
        <div className="arm-confirm-backdrop" role="presentation" onClick={closeAssignConfirm}>
          <div
            className="arm-confirm-modal arm-confirm-modal--assign"
            role="dialog"
            aria-modal="true"
            aria-labelledby="arm-assign-vol-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="arm-confirm-icon arm-confirm-icon--info">
              <i className="fa-solid fa-user-check" aria-hidden />
            </div>
            <h3 id="arm-assign-vol-title">Xác nhận giao nhiệm vụ</h3>
            <p>
              Bạn có muốn giao nhiệm vụ xác minh này cho tình nguyện viên{' '}
              <strong>{selectedVolunteer?.fullName || assignedVolunteerDisplay || 'đã chọn'}</strong> không?
            </p>
            <div className="arm-confirm-meta">
              <div><strong>Mã yêu cầu:</strong> {requestCode || '—'}</div>
              <div><strong>Địa điểm:</strong> {requestAddress || '—'}</div>
            </div>
            <div className="arm-confirm-actions">
              <button
                type="button"
                className="btn arm-confirm-cancel-btn"
                disabled={assignPending}
                onClick={closeAssignConfirm}
              >
                Hủy
              </button>
              <button
                type="button"
                className="btn arm-confirm-primary-btn"
                disabled={assignPending}
                onClick={() => void confirmAssignVolunteer()}
              >
                <i className={`fa-solid ${assignPending ? 'fa-spinner fa-spin' : 'fa-clipboard-check'}`} aria-hidden />{' '}
                {assignPending ? 'Đang xử lý...' : 'Giao nhiệm vụ'}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}

AdminReliefRequestVerificationBlock.propTypes = {
  verification: PropTypes.shape({
    assignedUserId: PropTypes.string,
    authorityContact: PropTypes.string,
    verifyStatus: PropTypes.string,
    verifyNote: PropTypes.string,
    dueAt: PropTypes.string,
    priority: PropTypes.string,
    assignmentNote: PropTypes.string,
    safetyNote: PropTypes.string,
    requiredEvidenceText: PropTypes.string,
    recommendation: PropTypes.string,
    volunteerReportSubmittedAt: PropTypes.string,
    checklistDone: PropTypes.number,
    checklistTotal: PropTypes.number,
    volunteerChecklist: PropTypes.arrayOf(
      PropTypes.shape({
        code: PropTypes.string,
        done: PropTypes.bool,
      }),
    ),
    volunteerFieldStatus: PropTypes.string,
    volunteerPreliminaryConclusion: PropTypes.string,
  }).isRequired,
  requestEvidence: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string,
      fileUrl: PropTypes.string,
      mimeType: PropTypes.string,
      fileName: PropTypes.string,
    }),
  ),
  assignedVolunteerDisplay: PropTypes.string,
  assignmentCommitted: PropTypes.bool,
  volunteerOptions: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.string.isRequired,
      fullName: PropTypes.string,
      phone: PropTypes.string,
      email: PropTypes.string,
      verifiedStatus: PropTypes.string,
      availableStatus: PropTypes.string,
      areaNote: PropTypes.string,
      skillsNote: PropTypes.string,
      skillsCodes: PropTypes.arrayOf(PropTypes.string),
      distanceKm: PropTypes.number,
      openTaskCount: PropTypes.number,
      overdueTaskCount: PropTypes.number,
      matchScore: PropTypes.number,
      recommendedReason: PropTypes.string,
      selectable: PropTypes.bool,
    }),
  ),
  volunteersLoadState: PropTypes.oneOf(['pending', 'error', 'success']),
  assignmentSavePending: PropTypes.bool,
  allowUnassignVolunteer: PropTypes.bool,
  unassignPending: PropTypes.bool,
  requestCode: PropTypes.string,
  requestAddress: PropTypes.string,
  onVerificationChange: PropTypes.func.isRequired,
  onRevertAssignmentFields: PropTypes.func,
  onSaveAssignmentUpdate: PropTypes.func,
  onAssignVolunteer: PropTypes.func,
  onUnassignVolunteer: PropTypes.func,
}

AdminReliefRequestVerificationBlock.defaultProps = {
  requestEvidence: [],
}
