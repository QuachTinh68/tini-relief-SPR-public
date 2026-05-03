import PropTypes from 'prop-types'
import { useNavigate } from 'react-router-dom'

import '../../assets/styles/landing/DonateBanner.css'

const amounts = [
  { label: '₫50,000', value: '₫50,000' },
  { label: '₫100,000', value: '₫100,000' },
  { label: '₫200,000', value: '₫200,000' },
  { label: '₫500,000', value: '₫500,000' },
  { label: '₫1,000,000', value: '₫1,000,000' },
  { label: 'Tự nhập', value: 'custom' },
]

function formatCustomAmount(input) {
  const num = String(input ?? '').replace(/[^\d]/g, '')
  if (!num) return null
  return `₫${Number(num).toLocaleString('vi-VN')}`
}

function DonateBannerSection({ amount, onAmountChange }) {
  const navigate = useNavigate()

  return (
    <section id="transparency" className="t3-donate-banner" data-aos="fade-up">
      <div className="t3-db-img">
        <img
          src="https://i.pinimg.com/1200x/a4/fe/da/a4feda2573e84a349db82afae0326ea5.jpg"
          alt="Khoảnh khắc sẻ chia"
        />
      </div>

      <div className="t3-db-text">
        <h4>Ủng hộ một lần</h4>
        <h2 className="t3-heading-serif">
          Tạo tác động
          <br />
          ngay hôm nay
        </h2>
        <p>
          Mỗi khoản đóng góp được cập nhật tiến độ sử dụng theo chiến dịch để đảm bảo minh bạch
          và hiệu quả.
        </p>

        <input className="t3-amount-input" type="text" value={amount} readOnly />

        <div className="t3-donate-input">
          {amounts.map((a) => (
            <span
              key={a.label}
              className="t3-amount-btn"
              role="button"
              tabIndex={0}
              onClick={() => {
                if (a.value === 'custom') {
                  const custom = window.prompt(
                    'Nhập số tiền bạn muốn ủng hộ (ví dụ: 250000):',
                  )
                  const formatted = formatCustomAmount(custom)
                  if (formatted) onAmountChange(formatted)
                  return
                }
                onAmountChange(a.value)
              }}
              onKeyDown={(e) => {
                if (e.key !== 'Enter' && e.key !== ' ') return
                e.preventDefault()
                if (a.value === 'custom') {
                  const custom = window.prompt(
                    'Nhập số tiền bạn muốn ủng hộ (ví dụ: 250000):',
                  )
                  const formatted = formatCustomAmount(custom)
                  if (formatted) onAmountChange(formatted)
                  return
                }
                onAmountChange(a.value)
              }}
            >
              {a.label}
            </span>
          ))}
        </div>

        <button
          className="t3-btn t3-btn-black"
          type="button"
          onClick={() => navigate('/campaigns')}
        >
          ỦNG HỘ NGAY
        </button>
      </div>
    </section>
  )
}

DonateBannerSection.propTypes = {
  amount: PropTypes.string.isRequired,
  onAmountChange: PropTypes.func.isRequired,
}

export default DonateBannerSection

