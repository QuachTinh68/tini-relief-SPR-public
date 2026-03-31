import '../../assets/styles/landing/Hero.css'

function HeroSection() {
  return (
    <section id="home" className="t3-hero" data-aos="fade-up">
      <div className="t3-hero-green-box">
        <div className="t3-hero-image-wrap" data-aos="fade-right" data-aos-delay="200">
          <img
            src="https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
            alt="Nụ cười trẻ em"
          />
        </div>

        <div className="t3-hero-content">
          <h1 className="t3-heading-serif" data-aos="fade-up" data-aos-delay="400">
            Không ai
            <br /> bị bỏ lại
            <br /> phía sau
          </h1>
          <p data-aos="fade-up" data-aos-delay="500">
            TiNi Relief kết nối cộng đồng để hỗ trợ trẻ em và gia đình dễ tổn thương. Mọi
            khoản đóng góp đều được theo dõi và công khai minh bạch theo từng chiến dịch.
          </p>
          <div data-aos="fade-up" data-aos-delay="600">
            <button className="t3-btn t3-btn-orange" type="button">
              ỦNG HỘ NGAY
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}

export default HeroSection

