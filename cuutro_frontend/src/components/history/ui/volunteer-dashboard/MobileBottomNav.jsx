export default function MobileBottomNav() {
  return (
    <nav className="vdb-bottom-nav">
      <button type="button" className="active"><i className="fa-solid fa-gauge-high" /><span>Tổng quan</span></button>
      <button type="button"><i className="fa-solid fa-list-check" /><span>Nhiệm vụ</span></button>
      <button type="button"><i className="fa-solid fa-location-dot" /><span>Bản đồ</span></button>
      <button type="button"><i className="fa-solid fa-camera" /><span>Quét QR</span></button>
    </nav>
  )
}

