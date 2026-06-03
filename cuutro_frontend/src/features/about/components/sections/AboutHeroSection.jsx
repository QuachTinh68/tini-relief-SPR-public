import PropTypes from 'prop-types'

import heroImage from '../../../../assets/images/usefull/ldp.jpg'
import { HERO_CAROUSEL_SLIDES, HERO_VALUE_PILLS } from '../../data/aboutContent'
import useHeroCarousel from '../../hooks/useHeroCarousel'
import AboutEyebrow from '../ui/AboutEyebrow'
import AboutHeroCarousel from '../ui/AboutHeroCarousel'
import AboutReveal from '../ui/AboutReveal'

function scrollToSection(id) {
  const el = document.getElementById(id)
  if (!el) return
  const top = el.getBoundingClientRect().top + window.scrollY - 100
  window.scrollTo({ top, behavior: 'smooth' })
}

export default function AboutHeroSection() {
  const carousel = useHeroCarousel(HERO_CAROUSEL_SLIDES.length)

  return (
    <section className="hero" id="about">
      <div className="container hero-grid">
        <AboutReveal>
          <AboutEyebrow>Về TiNi Relief</AboutEyebrow>
          <h1>
            Công nghệ kết nối <span>những tấm lòng</span> với nơi cần hỗ trợ.
          </h1>
          <p>
            TiNi Relief là nền tảng hỗ trợ quản lý chiến dịch cứu trợ và thiện nguyện theo hướng
            tập trung, minh bạch và có khả năng truy vết. Chúng tôi hướng đến việc rút ngắn khoảng
            cách giữa người cần giúp, nhà hảo tâm, tình nguyện viên và đơn vị điều phối địa phương.
          </p>
          <div className="hero-values" aria-label="Giá trị cốt lõi">
            {HERO_VALUE_PILLS.map((pill) => (
              <span key={pill.label} className="value-pill">
                <i className={pill.icon} aria-hidden="true" />
                {pill.label}
              </span>
            ))}
          </div>
          <div className="hero-actions">
            <button type="button" className="btn btn-primary" onClick={() => scrollToSection('difference')}>
              <i className="fa-solid fa-compass" aria-hidden="true" />
              Khám phá giải pháp
            </button>
            <button type="button" className="btn btn-outline" onClick={() => scrollToSection('workflow')}>
              <i className="fa-solid fa-circle-play" aria-hidden="true" />
              Xem cách vận hành
            </button>
          </div>
        </AboutReveal>

        <AboutReveal className="hero-visual">
          <div className="hero-photo">
            <img src={heroImage} alt="Hoạt động cứu trợ cộng đồng" />
          </div>
          <AboutHeroCarousel
            slides={HERO_CAROUSEL_SLIDES}
            index={carousel.index}
            onPrev={carousel.goPrev}
            onNext={carousel.goNext}
            onSelect={carousel.goTo}
          />
        </AboutReveal>
      </div>
    </section>
  )
}

AboutHeroSection.propTypes = {}
