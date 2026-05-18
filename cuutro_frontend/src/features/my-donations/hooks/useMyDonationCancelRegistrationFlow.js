import { useState } from 'react'

import { resolveClientErrorMessage } from '../../common/utils/apiError'
import { useCancelMyDonationRegistration } from '../../donations/hooks/useCancelMyDonationRegistration'
import { resolveDonationItemId } from '../utils/myDonationsMapper'

const INITIAL_TOAST = { open: false, title: '', message: '', variant: 'success' }

export function useMyDonationCancelRegistrationFlow() {
  const [cancelTarget, setCancelTarget] = useState(null)
  const [toast, setToast] = useState(INITIAL_TOAST)
  const cancelRegistrationMutation = useCancelMyDonationRegistration()

  function openCancelRegistration(entry) {
    setToast(INITIAL_TOAST)
    setCancelTarget(entry)
  }

  async function confirmCancelRegistration() {
    const donationItemId = resolveDonationItemId(cancelTarget?.rawItem)
    const donationId = cancelTarget?.donationId
    const itemTitle = cancelTarget?.title || 'hạng mục này'
    if (!donationId || !donationItemId || cancelRegistrationMutation.isPending) {
      if (!donationItemId && cancelTarget) {
        setCancelTarget(null)
        setToast({
          open: true,
          title: 'Không thể xóa đăng ký',
          message: 'Không tìm thấy mã hạng mục. Vui lòng tải lại trang.',
          variant: 'error',
        })
      }
      return
    }

    try {
      await cancelRegistrationMutation.mutateAsync({ donationId, donationItemId })
      setCancelTarget(null)
      setToast({
        open: true,
        title: 'Xóa đăng ký thành công',
        message: `Đã hủy đăng ký «${itemTitle}».`,
        variant: 'success',
      })
    } catch (err) {
      setCancelTarget(null)
      setToast({
        open: true,
        title: 'Không thể xóa đăng ký',
        message: resolveClientErrorMessage(err, 'Vui lòng thử lại sau.'),
        variant: 'error',
      })
    }
  }

  function dismissCancelRegistration() {
    if (cancelRegistrationMutation.isPending) return
    setCancelTarget(null)
  }

  function closeToast() {
    setToast(INITIAL_TOAST)
  }

  const cancellingItemId = cancelRegistrationMutation.isPending
    ? cancelRegistrationMutation.variables?.donationItemId
    : null

  return {
    cancelTarget,
    toast,
    cancellingItemId,
    openCancelRegistration,
    confirmCancelRegistration,
    dismissCancelRegistration,
    closeToast,
    cancelRegistrationMutation,
  }
}
