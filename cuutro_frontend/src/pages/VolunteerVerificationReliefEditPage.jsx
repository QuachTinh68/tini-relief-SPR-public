import VolunteerDashboardShell from '../features/volunteer-dashboard/layouts/VolunteerDashboardShell'
import AdminReliefRequestFormPage from './admin/requests/AdminReliefRequestFormPage'

export default function VolunteerVerificationReliefEditPage() {
  return (
    <VolunteerDashboardShell activeMenu="verify">
      <AdminReliefRequestFormPage />
    </VolunteerDashboardShell>
  )
}
