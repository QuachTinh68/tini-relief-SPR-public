import '../../assets/styles/landing/News.css'

const sideCards = [
  {
    img: 'https://i.pinimg.com/1200x/36/21/9c/36219cb27b868e59c0a6795f18a842a1.jpg',
    date: '20 Tháng 03, 2024',
    title: 'Báo cáo tác động: Quý I/2024 (minh bạch & kết quả)',
    delay: 100,
  },
  {
    img: 'https://cdn2.fptshop.com.vn/unsafe/mua_may_loc_nuoc_cho_truong_hoc_1_cc6c68d620.jpg',
    date: '18 Tháng 03, 2024',
    title: 'Câu chuyện hiện trường: Một hệ thống lọc nước thay đổi cả lớp học',
    delay: 200,
  },
]

const listItems = [
  {
    date: '12 Tháng 03, 2024',
    title: 'Hướng dẫn: Theo dõi minh bạch chiến dịch (tiến độ, hạng mục chi)',
  },
  { date: '10 Tháng 03, 2024', title: '5 cách tham gia thiện nguyện phù hợp với lịch bận rộn' },
  { date: '08 Tháng 03, 2024', title: 'Kết quả chiến dịch mùa đông: ấm áo, bữa ăn và sức khỏe' },
  { date: '05 Tháng 03, 2024', title: 'Câu hỏi thường gặp: Ủng hộ như thế nào để đúng nhu cầu?' },
]

function NewsSection() {
  return (
    <section id="blog" className="t3-container t3-news-sec">
      <div className="t3-sec-title" data-aos="fade-up">
        <h4>Từ Blog của chúng tôi</h4>
        <h2 className="t3-heading-serif">Cập nhật mới nhất</h2>
      </div>

      <div className="t3-news-grid">
        <div className="t3-news-left">
          {sideCards.map((c) => (
            <div
              key={c.title}
              className="t3-news-card"
              data-aos="fade-up"
              data-aos-delay={String(c.delay)}
            >
              <img src={c.img} alt={c.title} />
              <div className="t3-news-card-content">
                <div className="t3-news-date">{c.date}</div>
                <h3 className="t3-heading-serif">{c.title}</h3>
              </div>
            </div>
          ))}
        </div>

        <div className="t3-news-card" data-aos="fade-up" data-aos-delay="300">
          <img
            src="https://i.pinimg.com/736x/d3/1e/86/d31e868e4a4d149a02adb6891d371507.jpg"
            alt="Học bổng và giáo dục"
            className="t3-news-main-img"
          />
          <div className="t3-news-card-content">
            <div className="t3-news-date">15 Tháng 03, 2024</div>
            <h3 className="t3-heading-serif t3-news-main-title">
              Học bổng nhỏ, thay đổi lớn: hành trình trở lại trường của em N.
            </h3>
            <p className="t3-news-main-desc">
              Từ một khoản hỗ trợ học phí và dụng cụ học tập, em N. có thể tiếp tục đến lớp và
              nuôi dưỡng ước mơ của mình...
            </p>
            <div className="t3-news-author">
              <i className="fa-solid fa-circle-user" aria-hidden="true" /> Đội ngũ TiNi Relief
            </div>
          </div>
        </div>

        <div className="t3-news-list" data-aos="fade-left" data-aos-delay="400">
          {listItems.map((item) => (
            <div key={item.title} className="t3-news-list-item">
              <div className="t3-news-date">{item.date}</div>
              <h4 className="t3-heading-serif">{item.title}</h4>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default NewsSection

