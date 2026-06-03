import { Route, Routes } from 'react-router-dom'

import AdminLayout from '../features/admin/layouts/AdminLayout'
import CampaignDetailPage from '../pages/CampaignDetailPage'
import CampaignPublicReportsPage from '../pages/CampaignPublicReportsPage'
import CampaignListPage from '../pages/CampaignListPage'
import ForgotPasswordPage from '../pages/ForgotPasswordPage'
import LandingPage from '../pages/LandingPage'
import LoginPage from '../pages/LoginPage'
import RegisterPage from '../pages/RegisterPage'
import ReliefRequestPage from '../pages/ReliefRequestPage'
import ReliefRequestHistoryPage from '../pages/ReliefRequestHistoryPage'
import ReliefRequestDetailPage from '../pages/ReliefRequestDetailPage'
import DashboardPage from '../pages/admin/DashboardPage'
import CampaignsListPage from '../pages/admin/campaigns/CampaignsListPage'
import AdminCampaignDetailPage from '../pages/admin/campaigns/AdminCampaignDetailPage'
import AdminCampaignOpenMailPage from '../pages/admin/campaigns/AdminCampaignOpenMailPage'
import DonationDetailPage from '../pages/admin/donations/DonationDetailPage'
import DonationsListPage from '../pages/admin/donations/DonationsListPage'
import AdminReliefRequestsPage from '../pages/admin/requests/AdminReliefRequestsPage'
import AdminReliefRequestDetailPage from '../pages/admin/requests/AdminReliefRequestDetailPage'
import AdminReliefRequestFormPage from '../pages/admin/requests/AdminReliefRequestFormPage'
import AdminStagingPointDetailPage from '../pages/admin/staging-points/AdminStagingPointDetailPage'
import AdminStagingPointsPage from '../pages/admin/staging-points/AdminStagingPointsPage'
import UsersListPage from '../pages/admin/users/UsersListPage'
import AdminCampaignReportsPage from '../features/history/admin-reports/pages/AdminCampaignReportsPage'
import AdminCampaignReportDetailPage from '../features/history/admin-reports/pages/AdminCampaignReportDetailPage'
import MyDonationsPage from '../pages/MyDonationsPage'
import MyDonationCampaignDetailPage from '../pages/MyDonationCampaignDetailPage'
import CampaignMapPage from '../pages/CampaignMapPage'
import VolunteerRegistrationPage from '../pages/VolunteerRegistrationPage'
import VolunteerProfilePage from '../pages/VolunteerProfilePage'
import VolunteerDashboardPage from '../pages/VolunteerDashboardPage'
import VolunteerVerificationNeedDetailPage from '../pages/VolunteerVerificationNeedDetailPage'
import VolunteerVerificationReliefEditPage from '../pages/VolunteerVerificationReliefEditPage'
import VolunteerVerificationRequestDetailPage from '../pages/VolunteerVerificationRequestDetailPage'
import UserProfilePage from '../pages/UserProfilePage'
import AboutPage from '../pages/AboutPage'
import AiFaqPage from '../pages/AiFaqPage'
import ProtectedRoute from '../components/common/ProtectedRoute'

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/volunteer/register" element={<VolunteerRegistrationPage />} />
      <Route
        path="/volunteer/profile"
        element={(
          <ProtectedRoute roles={['VOLUNTEER', 'ADMIN']}>
            <VolunteerProfilePage />
          </ProtectedRoute>
        )}
      />
      <Route
        path="/volunteer/dashboard"
        element={(
          <ProtectedRoute roles={['VOLUNTEER', 'ADMIN']} requireVerified>
            <VolunteerDashboardPage />
          </ProtectedRoute>
        )}
      />
      <Route
        path="/volunteer/verification/:requestId/needs/:needId"
        element={(
          <ProtectedRoute roles={['VOLUNTEER', 'ADMIN']} requireVerified>
            <VolunteerVerificationNeedDetailPage />
          </ProtectedRoute>
        )}
      />
      <Route
        path="/volunteer/verification/:requestId/edit"
        element={(
          <ProtectedRoute roles={['VOLUNTEER', 'ADMIN']} requireVerified>
            <VolunteerVerificationReliefEditPage />
          </ProtectedRoute>
        )}
      />
      <Route
        path="/volunteer/verification/:requestId"
        element={(
          <ProtectedRoute roles={['VOLUNTEER', 'ADMIN']} requireVerified>
            <VolunteerVerificationRequestDetailPage />
          </ProtectedRoute>
        )}
      />
      <Route path="/profile" element={<UserProfilePage />} />
      <Route path="/campaigns" element={<CampaignListPage />} />
      <Route path="/campaign-map" element={<CampaignMapPage />} />
      <Route path="/about-us" element={<AboutPage />} />
      <Route path="/hoi-dap-ai" element={<AiFaqPage />} />
      <Route path="/relief-request/create" element={<ReliefRequestPage />} />
      <Route path="/relief-request/history" element={<ReliefRequestHistoryPage />} />
      <Route path="/relief-request/history/:requestId" element={<ReliefRequestDetailPage />} />
      <Route path="/campaigns/:campaignId" element={<CampaignDetailPage />} />
      <Route path="/campaigns/:campaignId/reports" element={<CampaignPublicReportsPage />} />
      <Route path="/my-donations" element={<MyDonationsPage />} />
      <Route path="/my-donations/campaigns/:campaignId" element={<MyDonationCampaignDetailPage />} />

      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="requests" element={<AdminReliefRequestsPage />} />
        <Route path="requests/create" element={<AdminReliefRequestFormPage />} />
        <Route path="requests/:requestId" element={<AdminReliefRequestDetailPage />} />
        <Route path="requests/:requestId/edit" element={<AdminReliefRequestFormPage />} />
        <Route path="donations" element={<DonationsListPage />} />
        <Route path="donations/:donationId" element={<DonationDetailPage />} />
        <Route path="campaigns" element={<CampaignsListPage />} />
        <Route path="campaigns/:campaignId/open-mail" element={<AdminCampaignOpenMailPage />} />
        <Route path="campaigns/:campaignId" element={<AdminCampaignDetailPage />} />
        <Route path="staging-points" element={<AdminStagingPointsPage />} />
        <Route path="staging-points/:pointId" element={<AdminStagingPointDetailPage />} />
        <Route path="users" element={<UsersListPage />} />
        <Route path="campaign-reports" element={<AdminCampaignReportsPage />} />
        <Route path="campaign-reports/:reportId" element={<AdminCampaignReportDetailPage />} />
      </Route>
    </Routes>
  )
}
