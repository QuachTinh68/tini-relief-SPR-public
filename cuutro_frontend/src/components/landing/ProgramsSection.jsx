import ldpImage from '../../assets/images/usefull/ldp.jpg'
import '../../assets/styles/landing/Programs.css'

const programs = [
  {
    img: 'https://file3.qdnd.vn/data/images/0/2025/09/06/upload_2083/0709thuy6.jpg?dpi=150&quality=100&w=870',
    title: 'Giáo dục & Học bổng',
    desc: 'Học bổng, dụng cụ học tập và lớp kỹ năng giúp trẻ duy trì việc học và tự tin phát triển.',
    delay: 100,
  },
  {
    img: 'https://suckhoedoisong.qltns.mediacdn.vn/Images/trongnguyen/2021/06/01/Tu-van-dinh-duong-895x597.jpg',
    title: 'Y tế & Dinh dưỡng',
    desc: 'Khám sàng lọc, hỗ trợ điều trị và dinh dưỡng học đường để trẻ khỏe mạnh mỗi ngày.',
    delay: 200,
  },
  {
    img: 'https://i.pinimg.com/1200x/3c/57/e3/3c57e32966f8cdf2e566a0dd7b3d4901.jpg',
    title: 'Nước sạch & Vệ sinh',
    desc: 'Hệ thống lọc nước, bồn rửa tay và truyền thông vệ sinh để giảm bệnh tật, tăng ngày đến lớp.',
    delay: 300,
  },
]

function ProgramsSection() {
  return (
    <section className="t3-container t3-programs-sec">
      <div data-aos="fade-up">
        <h4>Trọng tâm hoạt động</h4>
        <h2 className="t3-heading-serif">Các chương trình của chúng tôi</h2>
      </div>

      <div className="t3-prog-grid">
        {programs.map((p) => (
          <div
            key={p.title}
            className="t3-prog-card"
            data-aos="fade-up"
            data-aos-delay={String(p.delay)}
          >
            <img src={p.img} alt={p.title} />
            <h3 className="t3-heading-serif">{p.title}</h3>
            <p>{p.desc}</p>
          </div>
        ))}
      </div>

      <img
        src={ldpImage}
        alt="Cộng đồng cùng chung tay"
        className="t3-programs-banner"
        data-aos="zoom-in"
      />
    </section>
  )
}

export default ProgramsSection

