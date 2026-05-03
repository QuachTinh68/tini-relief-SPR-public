export default function VolunteerScheduleLegend() {
  return (
    <div className="vsc-legend-wrap">
      <div className="vsc-legend">
        <span className="vsc-leg">
          <i style={{ background: '#F9A825' }} />Xác minh yêu cầu
        </span>
        <span className="vsc-leg">
          <span className="vsc-leg-duo" aria-hidden="true">
            <i style={{ background: '#2563eb' }} />
            <i style={{ background: '#0369a1' }} />
          </span>
          Chiến dịch
        </span>
        <span className="vsc-leg">
          <i style={{ background: '#7c3aed' }} />Báo cáo
        </span>
        <span className="vsc-leg">
          <i style={{ background: '#FF7B38' }} />Nhắc hẹn
        </span>
      </div>
      <p className="vsc-legend-hint">
        <strong>Vàng</strong>: xác minh yêu cầu (tiền trạm). <strong>Chiến dịch</strong>: hai sắc xanh — tham gia và vai trò điều phối (theo vai trò trên chiến dịch). Di chuột lên chip để xem chi tiết loại; bấm mốc để mở cửa sổ và đi tới trang nghiệp vụ.
      </p>
    </div>
  )
}
