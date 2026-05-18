/** Đường dẫn khi bấm thẻ KPI trên dashboard admin */
export const ADMIN_KPI_LINKS = {
  impact: '/admin/donations',
  'pending-requests': '/admin/requests',
  'recorded-cash': '/admin/donations?kind=CASH',
  shipping: '/admin/staging-points',
  'active-campaign': '/admin/campaigns',
}

export function getAdminKpiLink(id) {
  return ADMIN_KPI_LINKS[id] || null
}
