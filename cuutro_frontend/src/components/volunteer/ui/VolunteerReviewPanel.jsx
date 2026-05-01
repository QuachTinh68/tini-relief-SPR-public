import { AVAILABILITY_OPTIONS, SKILLS } from '../../../features/volunteer-registration/constants/volunteerFormConstants'

const availabilityLabelMap = Object.fromEntries(AVAILABILITY_OPTIONS)
const verificationLabelMap = {
  PENDING: 'Chờ duyệt',
  VERIFIED: 'Đã xác minh',
  REJECTED: 'Từ chối',
}

function mask(cccd) {
  if (!cccd) return '—'
  const s = String(cccd)
  return `${s.slice(0, 3)}******${s.slice(-3)}`
}

function ReviewLine({ label, value }) {
  return (
    <div className="review-line">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  )
}

export default function VolunteerReviewPanel({ data }) {
  const skillLabels = (data.skills || []).map((k) =>
    k === 'OTHER' && data.skills_other ? `Khác: ${data.skills_other}` : SKILLS[k] || k,
  )
  const availabilityLabel = availabilityLabelMap[data.available_status] || data.available_status || '—'
  const verificationLabel = verificationLabelMap[data.verified_status] || data.verified_status || 'Chờ duyệt'

  return (
    <div className="review-grid">
      <div className="review-card">
        <h3><i className="fa-solid fa-user" aria-hidden /> Tài khoản</h3>
        <ReviewLine label="Họ tên" value={data.full_name || '—'} />
        <ReviewLine label="Email" value={data.email || '—'} />
        <ReviewLine label="SĐT" value={data.phone || '—'} />
        <ReviewLine label="Ngày sinh" value={data.dob || '—'} />
      </div>
      <div className="review-card">
        <h3><i className="fa-solid fa-id-card" aria-hidden /> Xác minh</h3>
        <ReviewLine label="CCCD" value={mask(data.cccd_number)} />
        <ReviewLine label="Địa chỉ" value={data.address_text || '—'} />
        <ReviewLine label="GPLX" value={data.driver_license_no || 'Không có'} />
        <ReviewLine
          label="Tệp"
          value={`${[data.fileNames.cccd_front, data.fileNames.cccd_back, data.fileNames.driver_license].filter(Boolean).length} tệp`}
        />
      </div>
      <div className="review-card">
        <h3><i className="fa-solid fa-screwdriver-wrench" aria-hidden /> Kỹ năng</h3>
        <ReviewLine label="Kỹ năng" value={skillLabels.join(', ') || '—'} />
        <ReviewLine label="Khu vực" value={(data.area || []).join(', ') || '—'} />
        <ReviewLine label="Khả dụng" value={availabilityLabel} />
        <ReviewLine label="Ngày rảnh" value={(data.available_days || []).join(', ') || '—'} />
        <ReviewLine label="Khung giờ rảnh" value={(data.available_slots || []).join(', ') || '—'} />
      </div>
      <div className="review-card">
        <h3><i className="fa-solid fa-shield-heart" aria-hidden /> An toàn</h3>
        <ReviewLine label="Liên hệ khẩn cấp" value={data.emergency_name || '—'} />
        <ReviewLine label="SĐT khẩn cấp" value={data.emergency_phone || '—'} />
        <ReviewLine
          label="Cam kết"
          value={
            data.consent_truth &&
            data.consent_safety &&
            data.consent_privacy &&
            data.consent_contact
              ? 'Đầy đủ'
              : 'Chưa đủ'
          }
        />
        <ReviewLine label="Trạng thái duyệt" value={verificationLabel} />
      </div>
    </div>
  )
}
