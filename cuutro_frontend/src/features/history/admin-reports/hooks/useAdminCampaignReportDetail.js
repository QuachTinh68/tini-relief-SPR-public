import { useQuery } from '@tanstack/react-query'

import { fetchAdminCampaignReportDetail } from '../api/adminCampaignReportsApi'

export function useAdminCampaignReportDetail(reportId) {
  return useQuery({
    queryKey: ['admin', 'campaign-reports', 'detail', reportId],
    queryFn: () => fetchAdminCampaignReportDetail(reportId),
    enabled: Boolean(reportId),
  })
}

