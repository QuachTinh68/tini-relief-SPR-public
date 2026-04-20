import { useCallback, useEffect, useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { queryKeys } from '../../../common/queryKeys'
import { resolveClientErrorMessage } from '../../../common/utils/apiError'
import {
  fetchAdminCampaignDetail,
  patchAdminCampaign,
  postCampaignOpenNotification,
  postOpenCampaign,
  uploadCampaignCover,
  clearCampaignCover,
  linkCampaignStagingPoint,
  unlinkCampaignStagingPoint,
} from '../api/adminCampaignApi'
import { datetimeLocalToInstantString, instantToDatetimeLocal } from '../utils/adminCampaignFormat'

function defaultSubject(campaignName, code) {
  const title = campaignName || 'Chiến dịch'
  return `[TiNi Relief] Chiến dịch ${code || ''} - ${title} đã được mở`.replace(/\s+/g, ' ').trim()
}

export default function useAdminCampaignManage(campaignId) {
  const queryClient = useQueryClient()
  const [form, setForm] = useState({
    name: '',
    description: '',
    publicSlug: '',
    fundraisingStartLocal: '',
    fundraisingEndLocal: '',
  })

  const q = useQuery({
    queryKey: queryKeys.admin.campaignManageDetail(campaignId),
    enabled: Boolean(campaignId),
    queryFn: () => fetchAdminCampaignDetail(campaignId),
  })

  useEffect(() => {
    const c = q.data?.campaign
    if (!c) return
    setForm({
      name: c.name || '',
      description: c.description || '',
      publicSlug: c.publicSlug || '',
      fundraisingStartLocal: instantToDatetimeLocal(c.fundraisingStartAt),
      fundraisingEndLocal: instantToDatetimeLocal(c.fundraisingEndAt),
    })
  }, [q.data])

  const patchMut = useMutation({
    mutationFn: (body) => patchAdminCampaign(campaignId, body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.campaignManageDetail(campaignId) })
    },
  })

  const openMut = useMutation({
    mutationFn: () => postOpenCampaign(campaignId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.campaignManageDetail(campaignId) })
      queryClient.invalidateQueries({ queryKey: queryKeys.campaignDetail(campaignId, 0) })
    },
  })

  const sendMut = useMutation({
    mutationFn: (body) => postCampaignOpenNotification(campaignId, body),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.campaignManageDetail(campaignId) })
    },
  })

  const coverUploadMut = useMutation({
    mutationFn: (file) => uploadCampaignCover(campaignId, file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.campaignManageDetail(campaignId) })
    },
  })

  const coverClearMut = useMutation({
    mutationFn: () => clearCampaignCover(campaignId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.campaignManageDetail(campaignId) })
    },
  })

  const linkStagingMut = useMutation({
    mutationFn: ({ stagingPointId }) => linkCampaignStagingPoint(campaignId, stagingPointId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.campaignManageDetail(campaignId) })
    },
  })

  const unlinkStagingMut = useMutation({
    mutationFn: (stagingPointId) => unlinkCampaignStagingPoint(campaignId, stagingPointId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.campaignManageDetail(campaignId) })
    },
  })

  const save = useCallback(() => {
    return patchMut.mutateAsync({
      name: form.name,
      description: form.description,
      publicSlug: form.publicSlug,
      fundraisingStartAt: datetimeLocalToInstantString(form.fundraisingStartLocal),
      fundraisingEndAt: datetimeLocalToInstantString(form.fundraisingEndLocal),
    })
  }, [patchMut, form])

  const detail = q.data
  const checklist = detail?.checklist
  const status = detail?.campaign?.status || ''
  const yeuCau = detail?.yeuCau
  const campaign = detail?.campaign

  const defaultWizardSubject = useMemo(
    () => defaultSubject(campaign?.name, yeuCau?.shortId),
    [campaign?.name, yeuCau?.shortId]
  )

  const sendNotification = useCallback((body) => sendMut.mutateAsync(body), [sendMut])

  return {
    loading: q.isPending,
    error: q.isError ? resolveClientErrorMessage(q.error, 'Không tải được chi tiết quản trị.') : '',
    detail,
    form,
    setForm,
    save,
    saving: patchMut.isPending,
    saveError: patchMut.isError ? resolveClientErrorMessage(patchMut.error, 'Không lưu được.') : '',
    openCampaign: () => openMut.mutateAsync(),
    opening: openMut.isPending,
    openError: openMut.isError ? resolveClientErrorMessage(openMut.error, 'Không mở được chiến dịch.') : '',
    sendNotification,
    sending: sendMut.isPending,
    sendError: sendMut.isError ? resolveClientErrorMessage(sendMut.error, 'Không gửi được thông báo.') : '',
    uploadCover: (file) => coverUploadMut.mutateAsync(file),
    uploadingCover: coverUploadMut.isPending,
    uploadCoverError: coverUploadMut.isError ? resolveClientErrorMessage(coverUploadMut.error, 'Không upload được ảnh.') : '',
    clearCover: () => coverClearMut.mutateAsync(),
    clearingCover: coverClearMut.isPending,
    clearCoverError: coverClearMut.isError ? resolveClientErrorMessage(coverClearMut.error, 'Không xóa được ảnh.') : '',
    linkStagingPoint: (stagingPointId) => linkStagingMut.mutateAsync({ stagingPointId }),
    linkingStagingPoint: linkStagingMut.isPending,
    linkStagingPointError: linkStagingMut.isError ? resolveClientErrorMessage(linkStagingMut.error, 'Không liên kết được điểm tập kết.') : '',
    unlinkStagingPoint: (stagingPointId) => unlinkStagingMut.mutateAsync(stagingPointId),
    unlinkingStagingPoint: unlinkStagingMut.isPending,
    unlinkStagingPointError: unlinkStagingMut.isError ? resolveClientErrorMessage(unlinkStagingMut.error, 'Không gỡ liên kết được điểm tập kết.') : '',
    checklist,
    status,
    defaultWizardSubject,
  }
}
