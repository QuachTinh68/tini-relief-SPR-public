import DonationStatusStepper from './DonationStatusStepper'
import { buildStepperStage, formatDateTime, formatMoney, statusToBadge } from '../utils/myDonationsMapper'

export default function AssetDonationItem({ entry }) {
  const badge = statusToBadge(entry.status)
  return (
    <article className="md-entry">
      <h4>{entry.title}</h4>
      <div className="md-entry-row">
        <div>Loại: {entry.subtype}</div>
        <div>Hình thức: {entry.quantityText}</div>
        <div>Giá trị ước tính: {formatMoney(entry.amountValue)}</div>
        <div>Trạng thái: <span className={`md-chip ${badge.className}`}>{badge.label}</span></div>
      </div>
      <div className="md-entry-row">
        <div>Thời gian: {formatDateTime(entry.createdAt)}</div>
        <div>Nội dung: {entry.message || '—'}</div>
        <div />
        <div />
      </div>
      <DonationStatusStepper stage={buildStepperStage(entry.status)} />
    </article>
  )
}

