import '../../assets/styles/landing/Opportunity.css'

function OpportunitySection() {
  return (
    <section id="about" className="t3-container t3-opportunity">
      <div className="t3-opp-images">
        <img
          src="https://i.pinimg.com/1200x/60/a8/4d/60a84dfeb33be58cf208d52ea990e580.jpg"
          className="t3-img-1"
          alt="Trẻ em vùng khó khăn"
          data-aos="fade-right"
        />
        <img
          src="https://i.pinimg.com/736x/cb/8c/88/cb8c88e79b7136104a751e1f5be0dc4c.jpg"
          className="t3-img-2"
          alt="Lớp học cộng đồng"
          data-aos="fade-up"
          data-aos-delay="200"
        />
      </div>

      <div className="t3-opp-text" data-aos="fade-left">
        <h2 className="t3-heading-serif">
          Mọi đứa trẻ đều xứng đáng
          <br />
          có cơ hội công bằng
          <br />
          để lớn lên và tỏa sáng
        </h2>
        <br />
        <h5>Cách khoản ủng hộ tạo ra tác động</h5>
        <p>
          Bạn có thể ủng hộ theo chiến dịch hoặc đóng góp định kỳ. Mỗi khoản đóng góp được
          ghi nhận theo mục tiêu (nước sạch, y tế, giáo dục, sinh kế) và công khai tiến độ
          sử dụng nguồn lực để cộng đồng cùng giám sát.
        </p>
        <button className="t3-btn t3-btn-orange" type="button">
          TÌM HIỂU THÊM
        </button>
      </div>
    </section>
  )
}

export default OpportunitySection

