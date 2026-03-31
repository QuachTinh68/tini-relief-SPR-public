export const queryKeys = {
  admin: {
    dashboardOverview: (granularity) => ['admin', 'dashboard', 'overview', granularity],
    donationsProcess: (filters) => ['admin', 'donations', 'process', filters],
    donationsCash: (filters) => ['admin', 'donations', 'cash', filters],
    donationDetail: (donationId) => ['admin', 'donations', 'detail', donationId],
  },
  myDonations: () => ['my-donations'],
  campaignDetail: (campaignId, refreshKey) => ['campaign-detail', campaignId, refreshKey],
  campaignLedger: (campaignId, q, kind, refreshKey) => ['campaign-ledger', campaignId, q, kind, refreshKey],
  campaignList: (filters) => ['campaign-list', filters],
  cashPaymentStatus: (donationId) => ['cash-payment-status', donationId],
}

