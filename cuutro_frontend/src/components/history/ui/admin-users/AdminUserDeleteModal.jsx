import AdminModalFrame from '../../../common/AdminModalFrame'

export default function AdminUserDeleteModal({ open, user, onClose, onConfirm, pending }) {
  return (
    <AdminModalFrame
      open={open}
      title={`Xóa tài khoản ${user?.fullName || ''}?`}
      subtitle={`Bạn có chắc chắn muốn xóa tài khoản ${user?.fullName || ''} (${user?.code || ''}) không?`}
      onClose={onClose}
      footer={(
        <>
          <button type="button" className="aum-btn aum-btn-light" onClick={onClose}>Hủy</button>
          <button type="button" className="aum-btn aum-btn-red" disabled={pending} onClick={onConfirm}>
            <i className="fa-solid fa-trash" /> Xóa tài khoản
          </button>
        </>
      )}
    >
      <div className="aum-notice aum-notice-red">
        <strong>Cảnh báo:</strong> Đây là hành động phá hủy và có thể ảnh hưởng tới quy trình vận hành.
      </div>
    </AdminModalFrame>
  )
}
