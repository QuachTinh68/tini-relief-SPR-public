import { SKILL_LABELS } from '../../../../features/history/profile-history/utils/volunteerProfileForm'

function renderChipList(items, className, mapper = (item) => item) {
  if (!items?.length) return <span className="chip">Chưa có</span>
  return items.map((item) => <span key={`${className}-${item}`} className={`chip ${className}`}>{mapper(item)}</span>)
}

export default function VolunteerSkillsCard({ profile }) {
  const v = profile?.volunteer || {}
  const skills = [...(v.skillsCodes || []), ...(v.skillsOther ? [v.skillsOther] : [])]
  const areas = [...(v.areaCodes || []), ...(v.areaOther ? [v.areaOther] : [])]

  return (
    <article className="aid-card aid-col-7">
      <div className="aid-card-header">
        <div>
          <div className="aid-title">Kỹ năng, khu vực & lịch rảnh</div>
          <div className="aid-sub">Dùng để Admin phân công đúng năng lực và địa bàn.</div>
        </div>
      </div>
      <div className="overview-section"><div className="overview-heading">Kỹ năng có thể tham gia</div><div className="chip-list">{renderChipList(skills, 'green', (item) => SKILL_LABELS[item] || item)}</div></div>
      <div style={{ height: 12 }} />
      <div className="overview-section"><div className="overview-heading">Khu vực có thể hoạt động</div><div className="chip-list">{renderChipList(areas, 'blue')}</div></div>
      <div style={{ height: 12 }} />
      <div className="overview-grid">
        <div className="overview-section"><div className="overview-heading">Lịch rảnh</div><div className="chip-list">{renderChipList(v.availableDays || [], 'orange')}</div></div>
        <div className="overview-section"><div className="overview-heading">Khung giờ</div><div className="chip-list">{renderChipList(v.availableSlots || [], 'orange')}</div></div>
      </div>
    </article>
  )
}
