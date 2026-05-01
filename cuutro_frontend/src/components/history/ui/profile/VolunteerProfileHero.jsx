function initials(value) {
  return String(value || '?')
    .split(' ')
    .filter(Boolean)
    .slice(-2)
    .map((part) => part[0]?.toUpperCase())
    .join('')
}

export default function VolunteerProfileHero({ profile, onEdit }) {
  return (
    <section className="profile-hero">
      <div className="profile-photo"><span className="initials">{initials(profile?.fullName)}</span></div>
      <div><div className="hero-name">{profile?.fullName || '—'}</div></div>
      <div className="hero-actions">
        <button className="btn" type="button" onClick={onEdit}><i className="fa-solid fa-pen-to-square" /> Cập nhật thông tin</button>
        <button className="btn secondary" type="button" onClick={() => window.print()}>
          <i className="fa-solid fa-file-pdf" /> In / Lưu PDF
        </button>
      </div>
    </section>
  )
}
