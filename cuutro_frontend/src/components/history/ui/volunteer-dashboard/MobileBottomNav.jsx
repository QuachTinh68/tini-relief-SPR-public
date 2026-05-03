import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'

export default function MobileBottomNav() {
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const fromPath = location.pathname.includes('/volunteer/verification') ? 'verify' : null
  const tab = searchParams.get('tab') || fromPath || 'overview'

  const setTab = (key) => {
    if (key === 'overview') navigate('/volunteer/dashboard', { replace: true })
    else navigate(`/volunteer/dashboard?tab=${encodeURIComponent(key)}`, { replace: true })
  }

  return (
    <nav className="vdb-bottom-nav">
      <button type="button" className={tab === 'overview' ? 'active' : ''} onClick={() => setTab('overview')}>
        <i className="fa-solid fa-gauge-high" />
        <span>Tổng quan</span>
      </button>
      <button type="button" className={tab === 'verify' ? 'active' : ''} onClick={() => setTab('verify')}>
        <i className="fa-solid fa-clipboard-check" />
        <span>Xác minh</span>
      </button>
      <button type="button" className={tab === 'map' ? 'active' : ''} onClick={() => setTab('map')}>
        <i className="fa-solid fa-location-dot" />
        <span>Bản đồ</span>
      </button>
      <button type="button">
        <i className="fa-solid fa-camera" />
        <span>Quét QR</span>
      </button>
    </nav>
  )
}
