import logo from '../assets/images/logos/logo.png'
import Footer from '../components/landing/Footer'
import FloatingNavbar from '../components/shared/FloatingNavbar'
import VolunteerFilesCard from '../components/history/ui/profile/VolunteerFilesCard'
import VolunteerOverviewCard from '../components/history/ui/profile/VolunteerOverviewCard'
import VolunteerProfileEditModal from '../components/history/ui/profile/VolunteerProfileEditModal'
import UserSecurityPanel from '../components/profile/ui/UserSecurityPanel'
import VolunteerProfileHero from '../components/history/ui/profile/VolunteerProfileHero'
import VolunteerSkillsCard from '../components/history/ui/profile/VolunteerSkillsCard'
import { useVolunteerProfilePage } from '../features/history/profile-history/hooks/useVolunteerProfilePage'
import '../features/history/profile-history/styles/volunteerProfilePage.css'
import '../features/user-profile/styles/userProfilePage.css'

export default function VolunteerProfilePage() {
  const state = useVolunteerProfilePage()

  return (
    <div className="vp-page">
      <FloatingNavbar brandLabel="TiNi Relief" brandLogoSrc={logo} />
      <main className="content"><div className="page">
        <VolunteerProfileHero
          profile={state.profile}
          onEdit={state.openEditor}
          onSecurity={state.openSecurity}
          onAvatarChange={state.onAvatarChange}
          avatarUploading={state.avatarUploading}
        />
        <VolunteerOverviewCard profile={state.profile} />
        {state.showSecurity ? (
          <UserSecurityPanel
            passwordForm={state.passwordForm}
            passwordError={state.passwordError}
            passwordSuccess={state.passwordSuccess}
            passwordSubmitting={state.passwordSubmitting}
            onPasswordChange={state.onPasswordChange}
            onPasswordSubmit={state.onPasswordSubmit}
          />
        ) : null}
        <section className="aid-row two-col-7-5">
          <VolunteerSkillsCard profile={state.profile} />
          <VolunteerFilesCard files={state.profile?.files || []} />
        </section>
        {state.profileQuery.isError ? <div className="up-error">{state.profileQuery.error?.message}</div> : null}
        {state.saveError ? <div className="up-error">{state.saveError}</div> : null}
        {state.avatarError ? <div className="up-error">{state.avatarError}</div> : null}
      </div></main>
      <VolunteerProfileEditModal
        open={state.modalOpen}
        form={state.form}
        errors={state.errors}
        dirty={state.dirty}
        saving={state.saving}
        onClose={state.closeEditor}
        onField={state.setField}
        onToggle={state.toggleInList}
        onSubmit={state.submit}
      />
      <Footer />
    </div>
  )
}
