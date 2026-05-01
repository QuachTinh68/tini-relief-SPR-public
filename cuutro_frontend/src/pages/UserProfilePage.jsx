import logo from '../assets/images/logos/logo.png'
import Footer from '../components/landing/Footer'
import FloatingNavbar from '../components/shared/FloatingNavbar'
import UserProfileHero from '../components/profile/ui/UserProfileHero'
import UserProfileOverviewCard from '../components/profile/ui/UserProfileOverviewCard'
import UserProfileEditForm from '../components/profile/ui/UserProfileEditForm'
import UserSecurityPanel from '../components/profile/ui/UserSecurityPanel'
import { useUserProfilePage } from '../features/user-profile/hooks/useUserProfilePage'
import '../components/common/common.css'
import '../features/user-profile/styles/userProfilePage.css'

export default function UserProfilePage() {
  const profileState = useUserProfilePage()

  return (
    <div className="up-page">
      <FloatingNavbar brandLabel="TiNi Relief" brandLogoSrc={logo} />
      <main className="up-main">
        <div className="up-shell">
          <UserProfileHero
            profile={profileState.profile}
            onEdit={profileState.openEditor}
            onSecurity={profileState.openSecurity}
            onAvatarChange={profileState.onAvatarChange}
            avatarUploading={profileState.avatarUploading}
          />

          <UserProfileOverviewCard profile={profileState.profile} />

          {profileState.showEditor ? (
            <UserProfileEditForm
              form={profileState.form}
              errors={profileState.errors}
              saving={profileState.saving}
              onChange={profileState.onChange}
              onSubmit={profileState.onSubmit}
              onCancel={profileState.closeEditor}
            />
          ) : null}

          {profileState.showSecurity ? (
            <UserSecurityPanel
              onRevoke={() => window.alert('Đã đăng xuất thiết bị khác (demo UI).')}
              passwordForm={profileState.passwordForm}
              passwordError={profileState.passwordError}
              passwordSuccess={profileState.passwordSuccess}
              passwordSubmitting={profileState.passwordSubmitting}
              onPasswordChange={profileState.onPasswordChange}
              onPasswordSubmit={profileState.onPasswordSubmit}
            />
          ) : null}

          {profileState.saveError ? <div className="up-error">{profileState.saveError}</div> : null}
          {profileState.avatarError ? <div className="up-error">{profileState.avatarError}</div> : null}
          {profileState.profileQuery.isError ? (
            <div className="up-error">{profileState.profileQuery.error?.message || 'Không tải được hồ sơ người dùng.'}</div>
          ) : null}
        </div>
      </main>
      <Footer />
    </div>
  )
}
