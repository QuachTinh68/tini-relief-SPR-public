import { useQuery } from '@tanstack/react-query'

import { fetchAdminCampaignReportsList } from '../api/adminCampaignReportsApi'

export function useAdminCampaignReportsList(filters) {
  return useQuery({
    queryKey: ['admin', 'campaign-reports', 'list', filters],
    queryFn: () => fetchAdminCampaignReportsList(filters),
    staleTime: 10_000,
  })
}

