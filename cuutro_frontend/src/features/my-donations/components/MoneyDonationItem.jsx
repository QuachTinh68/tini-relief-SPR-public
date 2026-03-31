import DonationStatusStepper from './DonationStatusStepper'
import { buildStepperStage, formatDateTime, statusToBadge } from '../utils/myDonationsMapper'

export default function MoneyDonationItem({ entry }) {
  const badge = statusToBadge(entry.status)
  return (
    <article className="md-entry">
      <h4>{entry.title}</h4>
      <div className="md-entry-row">
        <div>Loại: {entry.subtype}</div>
        <div>Giá trị: {entry.quantityText}</div>
        <div>Thời gian: {formatDateTime(entry.createdAt)}</div>
        <div>Trạng thái: <span className={`md-chip ${badge.className}`}>{badge.label}</span></div>
      </div>
      <DonationStatusStepper stage={buildStepperStage(entry.status)} />
    </article>
  )
}

