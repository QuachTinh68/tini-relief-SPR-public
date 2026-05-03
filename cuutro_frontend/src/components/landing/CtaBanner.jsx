import { useNavigate } from 'react-router-dom'

import '../../assets/styles/landing/CtaBanner.css'

function CtaBanner() {
  const navigate = useNavigate()

  return (
    <div id="join" className="t3-cta-banner" data-aos="zoom-in" data-aos-offset="-100">
      <div className="t3-cta-text">
        <h4>TRỞ THÀNH TÌNH NGUYỆN VIÊN</h4>
        <h2 className="t3-heading-serif">
          Chung tay cùng chúng tôi
          <br />
          để tạo ra một tương lai
          <br />
          tốt đẹp hơn.
        </h2>
      </div>
      <div className="t3-cta-img">
        <img
          src="https://i.pinimg.com/1200x/5b/23/24/5b2324b1ca454dd9d7108c6cab4385d5.jpg"
          alt="Tình nguyện viên"
        />
        <div className="t3-cta-btn-wrap">
          <button
            className="t3-btn t3-btn-orange t3-cta-btn"
            type="button"
            onClick={() => navigate('/volunteer/register')}
          >
            ĐĂNG KÝ NGAY
          </button>
        </div>
      </div>
    </div>
  )
}

export default CtaBanner

