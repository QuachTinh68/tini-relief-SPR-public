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
          src="https://images.unsplash.com/photo-1531123897727-8f129e1688ce?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"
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

