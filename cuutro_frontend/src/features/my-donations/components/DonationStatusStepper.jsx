const STEPS = ['Đã đăng ký', 'Đã duyệt', 'Đang vận chuyển', 'Đã giao']

export default function DonationStatusStepper({ stage = 0 }) {
  return (
    <ul className="md-stepper">
      {STEPS.map((step, index) => (
        <li key={step} className={`md-step ${index <= stage ? 'active' : ''}`}>
          {step}
        </li>
      ))}
    </ul>
  )
}

