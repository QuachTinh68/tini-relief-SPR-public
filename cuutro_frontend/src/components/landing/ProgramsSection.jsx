import '../../assets/styles/landing/Programs.css'

const programs = [
  {
    img: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
    title: 'Giáo dục & Học bổng',
    desc: 'Học bổng, dụng cụ học tập và lớp kỹ năng giúp trẻ duy trì việc học và tự tin phát triển.',
    delay: 100,
  },
  {
    img: 'https://images.unsplash.com/photo-1577896851231-70ef18881754?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
    title: 'Y tế & Dinh dưỡng',
    desc: 'Khám sàng lọc, hỗ trợ điều trị và dinh dưỡng học đường để trẻ khỏe mạnh mỗi ngày.',
    delay: 200,
  },
  {
    img: 'https://images.unsplash.com/photo-1511632765486-a01980e01a18?ixlib=rb-4.0.3&auto=format&fit=crop&w=600&q=80',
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
        src="https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?ixlib=rb-4.0.3&auto=format&fit=crop&w=1400&q=80"
        alt="Cộng đồng cùng chung tay"
        className="t3-programs-banner"
        data-aos="zoom-in"
      />
    </section>
  )
}

export default ProgramsSection

