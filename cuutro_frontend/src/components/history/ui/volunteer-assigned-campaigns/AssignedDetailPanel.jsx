import { useState } from 'react'
import PropTypes from 'prop-types'

import ConfirmModal from '../../../common/overlays/ConfirmModal'
import DonationItemsReviewSection from '../../../../features/donations/shared/DonationItemsReviewSection'

export default function AssignedDetailPanel({
  detail,
  onBack,
  onApproveAll,
  onSaveQty,
  onApproveItem,
  onConfirmItem,
  onRejectItem,
  isSavingQty,
  isUpdatingLine,
}) {
  const [confirmState, setConfirmState] = useState(null)

  if (!detail) return null

  function requestConfirm({ title, message, confirmText, tone, onConfirm }) {
    setConfirmState({ title, message, confirmText, tone, onConfirm })
  }

  function closeConfirm() {
    setConfirmState(null)
  }

  function handleConfirm() {
    if (typeof confirmState?.onConfirm === 'function') {
      confirmState.onConfirm()
    }
    closeConfirm()
  }

  const itemsDetail = {
    donationId: detail.id,
    statusCode: detail.statusCode || detail.status,
    items: detail.items,
  }

  return (
    <section className="panel panel--donation-detail">
      <div className="section-head">
        <div>
          <p>{detail.donor} · {detail.campaignName}</p>
        </div>
        <button type="button" className="btn btn-light" onClick={onBack}>Quay lại danh sách</button>
      </div>
      <div className="ticket-grid">
        <div className="ticket-field"><span>Người đóng góp</span><strong>{detail.donor} {detail.phone ? `· ${detail.phone}` : ''}</strong></div>
        <div className="ticket-field"><span>Ngày tạo</span><strong>{new Date(detail.createdAt).toLocaleString('vi-VN')}</strong></div>
        <div className="ticket-field"><span>Chiến dịch</span><strong>{detail.campaignName}</strong></div>
        <div className="ticket-field"><span>Điểm tập kết</span><strong>{detail.point || '—'}</strong></div>
      </div>
      <DonationItemsReviewSection
        detail={itemsDetail}
        onApproveAll={onApproveAll}
        onSaveQty={onSaveQty}
        onApproveItem={onApproveItem}
        onConfirmItem={onConfirmItem}
        onRejectItem={onRejectItem}
        isSavingQty={isSavingQty}
        isUpdatingLine={isUpdatingLine}
        requestConfirm={requestConfirm}
        showApproveAll
      />
      <div className="drawer-foot" style={{ padding: '14px 0 0', borderTop: '1px solid rgba(15,23,42,.08)', marginTop: 14 }}>
        <button type="button" className="btn btn-light" onClick={onBack}>Đóng</button>
      </div>
      <ConfirmModal
        open={Boolean(confirmState)}
        title={confirmState?.title || 'Xác nhận'}
        description={confirmState?.message || ''}
        confirmText={confirmState?.confirmText || 'Xác nhận'}
        tone={confirmState?.tone === 'danger' ? 'danger' : 'primary'}
        onCancel={closeConfirm}
        onConfirm={handleConfirm}
      />
    </section>
  )
}

AssignedDetailPanel.propTypes = {
  detail: PropTypes.object,
  onBack: PropTypes.func.isRequired,
  onApproveAll: PropTypes.func.isRequired,
  onSaveQty: PropTypes.func.isRequired,
  onApproveItem: PropTypes.func.isRequired,
  onConfirmItem: PropTypes.func.isRequired,
  onRejectItem: PropTypes.func.isRequired,
  isSavingQty: PropTypes.bool,
  isUpdatingLine: PropTypes.bool,
}

AssignedDetailPanel.defaultProps = {
  detail: null,
  isSavingQty: false,
  isUpdatingLine: false,
}
