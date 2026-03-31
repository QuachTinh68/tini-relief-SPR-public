import { useQuery } from '@tanstack/react-query'

import { fetchMyDonations } from '../api/donationApi'
import { queryKeys } from '../../common/queryKeys'

export function useMyDonationsQuery({ enabled = true } = {}) {
  return useQuery({
    queryKey: queryKeys.myDonations(),
    queryFn: async () => {
      const data = await fetchMyDonations()
      return Array.isArray(data) ? data : []
    },
    enabled,
    refetchInterval: 10000,
  })
}

