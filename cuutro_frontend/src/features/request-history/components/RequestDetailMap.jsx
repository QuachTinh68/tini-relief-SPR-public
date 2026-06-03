import PropTypes from 'prop-types'

import { labelIncidentType } from '../../admin/requests/utils/adminRequestLabels'

function safe(value) {
  return value === undefined || value === null || value === '' ? '—' : value
}

function safeIncident(value) {
  if (value === undefined || value === null || value === '') return '—'
  return labelIncidentType(value)
}

const VN_BOUNDS = {
  minLat: 8.18,
  maxLat: 23.39,
  minLng: 102.14,
  maxLng: 109.47,
}

function isInVietnam(lat, lng) {
  return lat >= VN_BOUNDS.minLat
    && lat <= VN_BOUNDS.maxLat
    && lng >= VN_BOUNDS.minLng
    && lng <= VN_BOUNDS.maxLng
}

function buildBbox(minLng, minLat, maxLng, maxLat) {
  return `${minLng}%2C${minLat}%2C${maxLng}%2C${maxLat}`
}

export default function RequestDetailMap({ lat, lng, addressText, affectedPeople, incidentType }) {
  const latNum = Number(lat)
  const lngNum = Number(lng)
  const valid = Number.isFinite(latNum) && Number.isFinite(lngNum)

  if (!valid) {
    return (
      <section className="rd-card rd-map-card">
        <div className="rd-section-title"><h2>Bản đồ vị trí yêu cầu</h2></div>
        <div className="rd-map-meta-row">
          <div className="rd-map-meta-item"><span>Địa chỉ</span><strong>{safe(addressText)}</strong></div>
          <div className="rd-map-meta-item"><span>Tọa độ</span><strong>—</strong></div>
          <div className="rd-map-meta-item"><span>Số người ảnh hưởng</span><strong>{safe(affectedPeople)}</strong></div>
          <div className="rd-map-meta-item"><span>Loại tình huống</span><strong>{safeIncident(incidentType)}</strong></div>
        </div>
        <div className="rd-notice">Yêu cầu hiện chưa có tọa độ để hiển thị bản đồ.</div>
      </section>
    )
  }

  const inVietnam = isInVietnam(latNum, lngNum)
  const delta = 0.01
  const localBbox = buildBbox(
    Math.max(VN_BOUNDS.minLng, lngNum - delta),
    Math.max(VN_BOUNDS.minLat, latNum - delta),
    Math.min(VN_BOUNDS.maxLng, lngNum + delta),
    Math.min(VN_BOUNDS.maxLat, latNum + delta),
  )
  const vietnamBbox = buildBbox(VN_BOUNDS.minLng, VN_BOUNDS.minLat, VN_BOUNDS.maxLng, VN_BOUNDS.maxLat)
  const marker = `${latNum}%2C${lngNum}`
  const src = inVietnam
    ? `https://www.openstreetmap.org/export/embed.html?bbox=${localBbox}&layer=mapnik&marker=${marker}`
    : `https://www.openstreetmap.org/export/embed.html?bbox=${vietnamBbox}&layer=mapnik`

  return (
    <section className="rd-card rd-map-card">
      <div className="rd-section-title"><h2>Bản đồ vị trí yêu cầu</h2></div>
      <div className="rd-map-meta-row">
        <div className="rd-map-meta-item"><span>Địa chỉ</span><strong>{safe(addressText)}</strong></div>
        <div className="rd-map-meta-item"><span>Tọa độ</span><strong>{latNum}, {lngNum}</strong></div>
        <div className="rd-map-meta-item"><span>Số người ảnh hưởng</span><strong>{safe(affectedPeople)}</strong></div>
        <div className="rd-map-meta-item"><span>Loại tình huống</span><strong>{safeIncident(incidentType)}</strong></div>
      </div>
      <div className="rd-map-frame-wrap">
        <iframe title="Bản đồ vị trí yêu cầu" loading="lazy" referrerPolicy="no-referrer-when-downgrade" src={src} />
      </div>
      {!inVietnam ? (
        <div className="rd-notice" style={{ marginTop: 10 }}>
          Tọa độ nằm ngoài phạm vi Việt Nam, bản đồ được giới hạn hiển thị trong lãnh thổ Việt Nam.
        </div>
      ) : null}
    </section>
  )
}

RequestDetailMap.propTypes = {
  lat: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  lng: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  addressText: PropTypes.string,
  affectedPeople: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  incidentType: PropTypes.string,
}

RequestDetailMap.defaultProps = {
  lat: null,
  lng: null,
  addressText: '',
  affectedPeople: '',
  incidentType: '',
}

