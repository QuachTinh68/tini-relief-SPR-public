import '../../assets/styles/landing/HowWeHelp.css'

const features = [
  {
    icon: 'fa-solid fa-faucet-drip',
    title: 'Nước sạch & Vệ sinh',
    desc: 'Giải pháp nước sạch, nhà vệ sinh học đường, thay đổi thói quen vệ sinh.',
    delay: 100,
  },
  {
    icon: 'fa-solid fa-stethoscope',
    title: 'Y tế cộng đồng',
    desc: 'Khám sàng lọc, hỗ trợ dinh dưỡng và phòng bệnh cho trẻ em.',
    delay: 200,
  },
  {
    icon: 'fa-solid fa-hands-holding-circle',
    title: 'Bảo vệ trẻ em',
    desc: 'Ngăn ngừa bạo lực, hỗ trợ tâm lý và đảm bảo quyền được an toàn.',
    delay: 300,
  },
  {
    icon: 'fa-solid fa-seedling',
    title: 'Sinh kế bền vững',
    desc: 'Hỗ trợ kỹ năng và sinh kế giúp gia đình tự đứng vững lâu dài.',
    delay: 400,
  },
]

function HowWeHelpSection() {
  return (
    <section className="t3-how-we-help">
      <div className="t3-hwh-left" data-aos="fade-right">
        <h4>Chúng tôi hỗ trợ như thế nào</h4>
        <h2 className="t3-heading-serif">
          Trao một tương lai
          <br />
          nhiều lựa chọn
        </h2>

        <hr className="t3-hwh-rule" />

        <h3 className="t3-heading-serif">Hành trình thay đổi bền vững bắt đầu từ trẻ em.</h3>
        <p>
          Trẻ em lớn lên trong khó khăn thường đối mặt với thiếu dinh dưỡng, gián đoạn học
          tập, hạn chế tiếp cận y tế và nhiều rào cản xã hội. Với sự chung tay của bạn,
          chúng tôi hỗ trợ nước sạch, chăm sóc sức khỏe, học bổng, kỹ năng sống và sinh kế
          để tạo ra tác động dài hạn.
        </p>
        <button className="t3-btn t3-btn-green" type="button">
          <i className="fa-regular fa-heart" aria-hidden="true" /> BẢO TRỢ MỘT EM NHỎ
        </button>
      </div>

      <div className="t3-hwh-right">
        {features.map((f) => (
          <div
            key={f.title}
            className="t3-feature-card"
            data-aos="zoom-in"
            data-aos-delay={String(f.delay)}
          >
            <i className={f.icon} aria-hidden="true" />
            <h4 className="t3-heading-serif">{f.title}</h4>
            <p>{f.desc}</p>
          </div>
        ))}
      </div>
    </section>
  )
}

export default HowWeHelpSection

