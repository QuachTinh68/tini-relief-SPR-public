export default function VolunteerSubmittedSuccess({ applicationId, onToast, onGoHome }) {
  return (
    <div className="success-screen">
      <div className="success-icon"><i className="fa-solid fa-circle-check" aria-hidden /></div>
      <h2>Cảm ơn bạn đã đăng ký trở thành tình nguyện viên!</h2>
      <p>
        Hồ sơ của bạn đã được ghi nhận và đang chờ Admin xét duyệt. Chúng tôi sẽ liên hệ khi cần bổ sung thông tin.
      </p>
      <p className="step-boost">
        Sự sẵn lòng của bạn là một phần quan trọng trong hành trình đưa hỗ trợ đến đúng người, đúng lúc.
      </p>
      <div className="timeline">
        <div className="timeline-item done">
          <div className="timeline-dot">1</div>
          <div className="timeline-box">
            <strong>Hồ sơ đã ghi nhận</strong>
            <span>
              Mã hồ sơ: <strong>{applicationId}</strong>.
            </span>
          </div>
        </div>
        <div className="timeline-item done">
          <div className="timeline-dot">2</div>
          <div className="timeline-box">
            <strong>Thông báo trạng thái</strong>
            <span>Hồ sơ đang ở trạng thái Chờ duyệt.</span>
          </div>
        </div>
        <div className="timeline-item">
          <div className="timeline-dot">3</div>
          <div className="timeline-box">
            <strong>Kết quả xét duyệt</strong>
            <span>Đội điều phối sẽ liên hệ khi cần.</span>
          </div>
        </div>
      </div>
      <div className="hero-actions" style={{ justifyContent: 'center', marginTop: 20 }}>
        <button
          type="button"
          className="btn"
          onClick={() =>
            onToast('Theo dõi hồ sơ', 'Mở /profile/volunteer khi có trang hồ sơ.')
          }
        >
          <i className="fa-solid fa-user-shield" aria-hidden /> Theo dõi hồ sơ
        </button>
        <button
          type="button"
          className="btn secondary"
          onClick={() => onToast('Cập nhật lịch rảnh', 'Mở phần lịch rảnh khi có module.')
          }
        >
          <i className="fa-solid fa-calendar-check" aria-hidden /> Cập nhật lịch rảnh
        </button>
        <button
          type="button"
          className="btn secondary"
          onClick={onGoHome}
        >
          <i className="fa-solid fa-house" aria-hidden /> Quay về trang chủ
        </button>
      </div>
    </div>
  )
}
