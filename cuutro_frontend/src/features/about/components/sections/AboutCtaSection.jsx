import PropTypes from 'prop-types'
import { useNavigate } from 'react-router-dom'

import AboutReveal from '../ui/AboutReveal'

export default function AboutCtaSection() {
  const navigate = useNavigate()

  return (
    <section className="cta" id="contact">
      <div className="container">
        <AboutReveal className="cta-box">
          <div>
            <h2>Cùng kiến tạo một hành trình thiện nguyện minh bạch hơn.</h2>
            <p>
              Mỗi yêu cầu được xử lý rõ ràng hơn, mỗi đóng góp được theo dõi tốt hơn và mỗi sự phối
              hợp trở nên kịp thời hơn.
            </p>
          </div>
          <button type="button" className="btn" onClick={() => navigate('/campaigns')}>
            <i className="fa-solid fa-arrow-up-right-from-square" aria-hidden="true" />
            Khám phá TiNi Relief
          </button>
        </AboutReveal>
      </div>
    </section>
  )
}

AboutCtaSection.propTypes = {}
