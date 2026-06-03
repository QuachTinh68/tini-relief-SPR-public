import PropTypes from 'prop-types'

import { VISION_CARDS } from '../../data/aboutContent'
import AboutEyebrow from '../ui/AboutEyebrow'
import AboutReveal from '../ui/AboutReveal'
import AboutSectionTitle from '../ui/AboutSectionTitle'

export default function AboutFoundationSection() {
  return (
    <section className="foundation">
      <div className="container foundation-grid">
        <AboutReveal>
          <AboutEyebrow>Điểm khởi đầu</AboutEyebrow>
          <AboutSectionTitle>
            Một nền tảng được xây dựng từ nhu cầu thực tế của cộng đồng.
          </AboutSectionTitle>
          <p>
            Trong các hoạt động cứu trợ, thông tin thường xuất hiện từ nhiều nguồn, dễ trùng lặp
            và khó kiểm chứng. Việc tiếp nhận đóng góp, phân bổ hiện vật và theo dõi tiến độ cũng
            có thể bị chia cắt giữa nhiều bảng tính hoặc kênh liên lạc. TiNi Relief được hình thành
            để gom các bước quan trọng về một luồng vận hành thống nhất.
          </p>
        </AboutReveal>

        <AboutReveal className="vision-cards">
          {VISION_CARDS.map((card) => (
            <article key={card.title} className="vision-card">
              <i className={card.icon} aria-hidden="true" />
              <h3>{card.title}</h3>
              <p>{card.text}</p>
            </article>
          ))}
        </AboutReveal>
      </div>
    </section>
  )
}

AboutFoundationSection.propTypes = {}
