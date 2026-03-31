import { Route, Routes } from 'react-router-dom'

import AdminLayout from '../features/admin/layouts/AdminLayout'
import CampaignDetailPage from '../pages/CampaignDetailPage'
import CampaignListPage from '../pages/CampaignListPage'
import ForgotPasswordPage from '../pages/ForgotPasswordPage'
import LandingPage from '../pages/LandingPage'
import LoginPage from '../pages/LoginPage'
import RegisterPage from '../pages/RegisterPage'
import DashboardPage from '../pages/admin/DashboardPage'
import CampaignsListPage from '../pages/admin/campaigns/CampaignsListPage'
import DonationDetailPage from '../pages/admin/donations/DonationDetailPage'
import DonationsListPage from '../pages/admin/donations/DonationsListPage'
import UsersListPage from '../pages/admin/users/UsersListPage'
import MyDonationsPage from '../pages/MyDonationsPage'
import MyDonationCampaignDetailPage from '../pages/MyDonationCampaignDetailPage'

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/campaigns" element={<CampaignListPage />} />
      <Route path="/campaigns/:campaignId" element={<CampaignDetailPage />} />
      <Route path="/my-donations" element={<MyDonationsPage />} />
      <Route path="/my-donations/campaigns/:campaignId" element={<MyDonationCampaignDetailPage />} />

      <Route path="/admin" element={<AdminLayout />}>
        <Route index element={<DashboardPage />} />
        <Route path="donations" element={<DonationsListPage />} />
        <Route path="donations/:donationId" element={<DonationDetailPage />} />
        <Route path="campaigns" element={<CampaignsListPage />} />
        <Route path="users" element={<UsersListPage />} />
      </Route>
    </Routes>
  )
}
