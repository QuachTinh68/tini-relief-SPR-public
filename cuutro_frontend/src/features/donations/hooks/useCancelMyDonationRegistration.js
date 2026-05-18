import { useMutation, useQueryClient } from '@tanstack/react-query'

import { queryKeys } from '../../common/queryKeys'
import { cancelMyDonationRegistration } from '../api/donationApi'

export function useCancelMyDonationRegistration() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ donationId, donationItemId }) =>
      cancelMyDonationRegistration(donationId, donationItemId),
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.myDonations() }),
        queryClient.invalidateQueries({ queryKey: queryKeys.myDonationsSummary() }),
      ])
    },
  })
}
