import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { queryKeys } from '../../common/queryKeys'
import {
  fetchVolunteerVerificationDetail,
  saveVolunteerVerificationDraft,
  submitVolunteerVerificationReport,
  uploadVolunteerVerificationEvidence,
} from '../api/volunteerVerificationApi'

export function useVolunteerVerificationRequestDetail(requestId) {
  const queryClient = useQueryClient()
  const enabled = Boolean(requestId)

  const detailQuery = useQuery({
    queryKey: queryKeys.volunteer.verificationDetail(requestId),
    queryFn: () => fetchVolunteerVerificationDetail(requestId),
    enabled,
  })

  const invalidate = async () => {
    await queryClient.invalidateQueries({ queryKey: ['volunteer', 'verification', 'list'] })
    if (requestId) {
      await queryClient.invalidateQueries({ queryKey: queryKeys.volunteer.verificationDetail(requestId) })
    }
  }

  const draftMut = useMutation({
    mutationFn: ({ payload }) => saveVolunteerVerificationDraft(requestId, payload),
    onSuccess: invalidate,
  })

  const submitMut = useMutation({
    mutationFn: ({ payload }) => submitVolunteerVerificationReport(requestId, payload),
    onSuccess: invalidate,
  })

  const uploadEvidenceMut = useMutation({
    mutationFn: ({ kind, files }) => uploadVolunteerVerificationEvidence(requestId, kind, files),
    onSuccess: invalidate,
  })

  return {
    detailQuery,
    draftMut,
    submitMut,
    uploadEvidenceMut,
  }
}
