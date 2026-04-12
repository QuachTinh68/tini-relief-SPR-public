export const queryKeys = {
  admin: {
    dashboardOverview: (granularity) => ['admin', 'dashboard', 'overview', granularity],
    requestsList: (filters) => ['admin', 'requests', 'list', filters],
    requestDetail: (requestId) => ['admin', 'requests', 'detail', requestId],
    donationsProcess: (filters) => ['admin', 'donations', 'process', filters],
    donationsCash: (filters) => ['admin', 'donations', 'cash', filters],
    donationDetail: (donationId) => ['admin', 'donations', 'detail', donationId],
  },
  myDonations: () => ['my-donations'],
  myDonationsSummary: () => ['my-donations-summary'],
  campaignDetail: (campaignId, refreshKey) => ['campaign-detail', campaignId, refreshKey],
  campaignLedger: (campaignId, q, kind, refreshKey) => ['campaign-ledger', campaignId, q, kind, refreshKey],
  campaignList: (filters) => ['campaign-list', filters],
  campaignMap: (filters) => ['campaign-map', filters],
  cashPaymentStatus: (donationId) => ['cash-payment-status', donationId],
}

