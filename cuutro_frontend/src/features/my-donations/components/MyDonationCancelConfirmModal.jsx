import ConfirmModal from '../../../components/common/overlays/ConfirmModal'
import '../../../components/common/common.css'

export default function MyDonationCancelConfirmModal({
  cancelTarget,
  isPending,
  onCancel,
  onConfirm,
}) {
  return (
    <ConfirmModal
      open={Boolean(cancelTarget)}
      title="Xác nhận xóa đăng ký"
      description={
        cancelTarget
          ? `Bạn có chắc chắn muốn xóa đăng ký «${cancelTarget.title}» (${cancelTarget.quantityText || '—'})? Hành động này không thể hoàn tác.`
          : ''
      }
      confirmText={isPending ? 'Đang xử lý…' : 'Xóa đăng ký'}
      cancelText="Giữ lại"
      tone="danger"
      confirmDisabled={isPending}
      cancelDisabled={isPending}
      onCancel={onCancel}
      onConfirm={onConfirm}
    />
  )
}
