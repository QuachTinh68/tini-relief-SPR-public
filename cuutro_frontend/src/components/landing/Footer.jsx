import '../../assets/styles/landing/Footer.css'
import logo from '../../assets/images/logos/logo_KL_tn.png'

function Footer() {
  return (
    <footer id="policies" className="t3-footer">
      <div className="t3-container t3-footer-grid">
        <div>
          <div className="t3-footer-logo">
            <img className="t3-footer-logo-img" src={logo} alt="TiNi Relief logo" />
            TiNi Relief
          </div>
          <p>
            Bạn cần hỗ trợ?
            <br />
            Gọi hoặc liên hệ với chúng tôi.
          </p>
          <p className="t3-footer-hotline">+(84) 1800 700 999</p>
          <p>TP. Hồ Chí Minh, Việt Nam</p>
          <p className="t3-footer-email">contact@tinirelief.vn</p>
        </div>

        <div>
          <h3>Liên kết nhanh</h3>
          <ul>
            <li>Đồng hành cùng chúng tôi</li>
            <li>Về TiNi Relief</li>
            <li>Tài nguyên minh bạch</li>
            <li>Câu chuyện tác động</li>
            <li>Báo cáo & tài chính</li>
          </ul>
        </div>

        <div>
          <h3>Chương trình</h3>
          <ul>
            <li>Bảo trợ trẻ em</li>
            <li>Nước sạch & vệ sinh</li>
            <li>Y tế cộng đồng</li>
            <li>Giáo dục</li>
            <li>Sinh kế bền vững</li>
          </ul>
        </div>

        <div>
          <h3>Bản tin</h3>
          <p>Nhận tin mới &amp; cập nhật chiến dịch</p>
          <div className="t3-newsletter-input">
            <input type="email" placeholder="Email của bạn" />
            <button type="button" aria-label="Subscribe">
              <i className="fa-solid fa-paper-plane" aria-hidden="true" />
            </button>
          </div>
          <div className="t3-social-icons" aria-label="Social">
            <i className="fa-brands fa-facebook-f" aria-hidden="true" />
            <i className="fa-brands fa-twitter" aria-hidden="true" />
            <i className="fa-brands fa-instagram" aria-hidden="true" />
            <i className="fa-brands fa-youtube" aria-hidden="true" />
          </div>
        </div>
      </div>

      <div className="t3-container t3-footer-bottom">
        <p>© 2024 - TiNi Relief. Minh bạch – Hiệu quả – Bền vững.</p>
      </div>
    </footer>
  )
}

export default Footer

