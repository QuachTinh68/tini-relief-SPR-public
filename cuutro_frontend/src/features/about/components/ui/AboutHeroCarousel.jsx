import PropTypes from 'prop-types'

export default function AboutHeroCarousel({ slides, index, onPrev, onNext, onSelect }) {
  return (
    <div className="hero-carousel" aria-label="Quy trình vận hành">
      <div className="hero-carousel-track">
        {slides.map((slide, slideIndex) => (
          <div
            key={slide.number}
            className={`hero-carousel-slide${slideIndex === index ? ' is-active' : ''}`}
          >
            <strong>{slide.number}</strong>
            <span>{slide.text}</span>
          </div>
        ))}
      </div>
      <div className="hero-carousel-nav">
        <button type="button" className="hero-carousel-btn" onClick={onPrev} aria-label="Slide trước">
          <i className="fa-solid fa-chevron-left" aria-hidden="true" />
        </button>
        <div className="hero-carousel-dots" role="tablist" aria-label="Chọn slide">
          {slides.map((slide, slideIndex) => (
            <button
              key={slide.number}
              type="button"
              className={`hero-carousel-dot${slideIndex === index ? ' is-active' : ''}`}
              aria-label={`Slide ${slideIndex + 1}`}
              onClick={() => onSelect(slideIndex)}
            />
          ))}
        </div>
        <button type="button" className="hero-carousel-btn" onClick={onNext} aria-label="Slide sau">
          <i className="fa-solid fa-chevron-right" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}

AboutHeroCarousel.propTypes = {
  slides: PropTypes.arrayOf(PropTypes.shape({
    number: PropTypes.string.isRequired,
    text: PropTypes.string.isRequired,
  })).isRequired,
  index: PropTypes.number.isRequired,
  onPrev: PropTypes.func.isRequired,
  onNext: PropTypes.func.isRequired,
  onSelect: PropTypes.func.isRequired,
}
