import { resolveApiMediaUrl } from '../../../../features/common/utils/resolveApiMediaUrl'
import { getDefaultAvatarForUser } from '../../../../features/common/utils/defaultAvatarForUser'

function initials(value) {
  return String(value || '?')
    .split(' ')
    .filter(Boolean)
    .slice(-2)
    .map((part) => part[0]?.toUpperCase())
    .join('')
}

export default function VolunteerProfileHero({ profile, onEdit, onSecurity, onAvatarChange, avatarUploading }) {
  const avatarSrc = resolveApiMediaUrl(profile?.avatarUrl) || getDefaultAvatarForUser(profile)

  return (
    <section className="profile-hero">
      <label className="profile-photo profile-photo-label">
        {avatarSrc ? (
          <img src={avatarSrc} alt={profile?.fullName || 'avatar'} className="profile-photo-img" />
        ) : (
          <span className="initials">{initials(profile?.fullName)}</span>
        )}
        <span className="profile-photo-edit" aria-hidden="true">
          <i className="fa-solid fa-camera" />
        </span>
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="profile-photo-input"
          onChange={(e) => onAvatarChange?.(e.target.files?.[0])}
          disabled={avatarUploading}
        />
      </label>
      <div><div className="hero-name">{profile?.fullName || '—'}</div></div>
      <div className="hero-actions">
        <button className="btn" type="button" onClick={onEdit}><i className="fa-solid fa-pen-to-square" /> Cập nhật thông tin</button>
        <button className="btn blue" type="button" onClick={onSecurity}>
          <i className="fa-solid fa-shield-halved" /> Quản lý bảo mật
        </button>
      </div>
    </section>
  )
}
