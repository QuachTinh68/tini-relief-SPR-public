import '../../assets/styles/landing/Opportunity.css'

function OpportunitySection() {
  return (
    <section id="about" className="t3-container t3-opportunity">
      <div className="t3-opp-images">
        <img
          src="https://images.unsplash.com/photo-1518398046578-8cca57782e17?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"
          className="t3-img-1"
          alt="Trẻ em vùng khó khăn"
          data-aos="fade-right"
        />
        <img
          src="https://images.unsplash.com/photo-1532367152011-8fc4d41bf63a?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80"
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

