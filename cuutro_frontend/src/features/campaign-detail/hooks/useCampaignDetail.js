import { useQuery } from '@tanstack/react-query'

import {
  buildCampaignDetailEndpoint,
  buildFallbackCampaignDetail,
  mapCampaignDetailResponse,
} from '../utils/campaignDetailTransform'
import { authFetchJson } from '../../auth/api/authHttp'
import { resolveClientErrorMessage } from '../../common/utils/apiError'
import { queryKeys } from '../../common/queryKeys'

export default function useCampaignDetail(campaignId, refreshKey = 0) {
  const {
    data: detail,
    isPending: loading,
    isError,
    error,
  } = useQuery({
    queryKey: queryKeys.campaignDetail(campaignId, refreshKey),
    enabled: Boolean(campaignId),
    queryFn: async () => {
      const payload = await authFetchJson(buildCampaignDetailEndpoint(campaignId), undefined, {
        skipAuth: false,
      })
      return mapCampaignDetailResponse(payload)
    },
    refetchInterval: 10000,
  })

  return {
    ...(detail || buildFallbackCampaignDetail()),
    loading,
    error: isError
      ? resolveClientErrorMessage(error, 'Không thể tải chi tiết chiến dịch từ máy chủ.')
      : '',
  }
}
