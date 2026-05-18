import ToastMessage from '../../../components/shared/ToastMessage'
import MyDonationCancelConfirmModal from './MyDonationCancelConfirmModal'

export default function MyDonationCancelRegistrationOverlay({
  cancelTarget,
  toast,
  isPending,
  onCancel,
  onConfirm,
  onCloseToast,
}) {
  return (
    <>
      <MyDonationCancelConfirmModal
        cancelTarget={cancelTarget}
        isPending={isPending}
        onCancel={onCancel}
        onConfirm={onConfirm}
      />
      <ToastMessage
        open={toast.open}
        title={toast.title}
        message={toast.message}
        variant={toast.variant}
        onClose={onCloseToast}
      />
    </>
  )
}
