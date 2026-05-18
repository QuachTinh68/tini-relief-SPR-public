import { canCancelDonationRegistration } from '../utils/myDonationsMapper'

export default function CancelRegistrationButton({
  entry,
  className = 'mdp-btn danger',
  iconOnly = false,
  disabled,
  onClick,
}) {
  if (!canCancelDonationRegistration(entry)) return null

  const label = 'Xóa đăng ký'
  const btnClass = iconOnly ? `${className} icon-only` : className

  return (
    <button
      type="button"
      className={btnClass}
      onClick={onClick}
      disabled={disabled}
      title={label}
      aria-label={label}
    >
      <i className="fa-solid fa-trash-can" aria-hidden />
      {iconOnly ? null : <span>{label}</span>}
    </button>
  )
}
