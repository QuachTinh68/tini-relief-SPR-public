import { resolveApiMediaUrl } from '../../../features/common/utils/resolveApiMediaUrl'
import { getDefaultAvatarForUser } from '../../../features/common/utils/defaultAvatarForUser'

export default function UserProfileHero({ profile, onEdit, onSecurity, onAvatarChange, avatarUploading }) {
  const initials = (profile?.fullName || '?')
    .split(' ')
    .map((x) => x[0])
    .slice(-2)
    .join('')
    .toUpperCase()

  const avatarSrc = resolveApiMediaUrl(profile?.avatarUrl) || getDefaultAvatarForUser(profile)

  return (
    <section className="up-hero">
      <label className="up-avatar up-avatar-label">
        {avatarSrc ? <img src={avatarSrc} alt={profile?.fullName || 'avatar'} className="up-avatar-img" /> : initials}
        <span className="up-avatar-edit" aria-hidden="true">
          <i className="fa-solid fa-camera" />
        </span>
        <input
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="up-avatar-input"
          onChange={(e) => onAvatarChange(e.target.files?.[0])}
          disabled={avatarUploading}
        />
      </label>
      <div>
        <h1>{profile?.fullName || 'Người dùng'}</h1>
      </div>
      <div className="up-hero-actions">
        <button className="up-btn" type="button" onClick={onEdit}>Chỉnh sửa hồ sơ</button>
        <button className="up-btn up-btn-blue" type="button" onClick={onSecurity}>Quản lý bảo mật</button>
      </div>
    </section>
  )
}
