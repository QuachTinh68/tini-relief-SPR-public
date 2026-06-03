import { useQuery } from '@tanstack/react-query'

import { resolveClientErrorMessage } from '../../common/utils/apiError'
import { queryKeys } from '../../common/queryKeys'
import { fetchAboutOverview } from '../api/aboutApi'

export default function useAboutPage() {
  const query = useQuery({
    queryKey: queryKeys.aboutOverview(),
    queryFn: fetchAboutOverview,
    staleTime: 60_000,
  })

  return {
    overview: query.data,
    loading: query.isLoading,
    error: query.error ? resolveClientErrorMessage(query.error) : '',
    refetch: query.refetch,
  }
}
