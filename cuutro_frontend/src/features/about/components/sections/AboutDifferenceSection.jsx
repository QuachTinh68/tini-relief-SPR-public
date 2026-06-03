import PropTypes from 'prop-types'

import { DIFFERENCE_CARDS } from '../../data/aboutContent'
import AboutEyebrow from '../ui/AboutEyebrow'
import AboutReveal from '../ui/AboutReveal'
import AboutSectionTitle from '../ui/AboutSectionTitle'

export default function AboutDifferenceSection() {
  return (
    <section className="difference" id="difference">
      <div className="container">
        <AboutReveal className="section-head">
          <div>
            <AboutEyebrow>Điểm khác biệt</AboutEyebrow>
            <AboutSectionTitle>Không chỉ là nơi kêu gọi quyên góp.</AboutSectionTitle>
          </div>
          <p className="section-lead">
            TiNi Relief kết hợp lớp truyền thông chiến dịch với lớp xác minh, tiếp nhận, điều phối
            và báo cáo. Mục tiêu là tạo ra một bức tranh xuyên suốt thay vì những thao tác rời rạc.
          </p>
        </AboutReveal>

        <div className="difference-flow difference-grid" role="list" aria-label="Luồng vận hành TiNi Relief">
          {DIFFERENCE_CARDS.flatMap((card, index) => {
            const nodes = [
              <AboutReveal
                key={card.title}
                className={`diff-card diff-card--${card.tone}`}
                as="article"
              >
                <div className="diff-card-icon" aria-hidden="true">
                  <i className={card.icon} />
                </div>
                <h3>{card.title}</h3>
                <p>{card.text}</p>
              </AboutReveal>,
            ]

            if (index < DIFFERENCE_CARDS.length - 1) {
              nodes.push(
                <div key={`${card.title}-connector`} className="diff-flow-connector" aria-hidden="true">
                  <i className="fa-solid fa-chevron-right" />
                </div>,
              )
            }

            return nodes
          })}
        </div>
      </div>
    </section>
  )
}

AboutDifferenceSection.propTypes = {}
