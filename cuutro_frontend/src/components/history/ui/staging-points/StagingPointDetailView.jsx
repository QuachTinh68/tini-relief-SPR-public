function formatQty(value) {
  return new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 2 }).format(Number(value || 0))
}

function safe(value) {
  return value === undefined || value === null || value === '' ? '—' : value
}

const LABELS = {
  name: 'Tên điểm',
  addressText: 'Địa chỉ',
  contactName: 'Volunteer phụ trách',
  contactPhone: 'Số điện thoại',
  lat: 'Lat',
  lng: 'Lng',
  note: 'Ghi chú',
}

function badgeClass(status) {
  const s = String(status || '').toUpperCase()
  if (['READY', 'ACTIVE', 'FUNDRAISING_OPEN', 'RUNNING'].includes(s)) return 'success'
  if (['PAUSED', 'CLOSED', 'ENDED', 'ARCHIVED'].includes(s)) return 'muted'
  return 'warning'
}

function statusLabel(status) {
  const s = String(status || '').toUpperCase()
  const map = {
    READY: 'Sẵn sàng',
    ACTIVE: 'Đang hoạt động',
    FUNDRAISING_OPEN: 'Đang kêu gọi',
    RUNNING: 'Đang triển khai',
    PAUSED: 'Tạm dừng',
    CLOSED: 'Đã đóng',
    ENDED: 'Đã kết thúc',
    ARCHIVED: 'Lưu trữ',
  }
  return map[s] || status || '—'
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

function buildMapSrc(latNum, lngNum) {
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
  return { src, inVietnam }
}

export default function StagingPointDetailView({ detail, onBack, onOpenEdit }) {
  const latNum = Number(detail.lat)
  const lngNum = Number(detail.lng)
  const hasCoords = Number.isFinite(latNum) && Number.isFinite(lngNum)
  const mapData = hasCoords ? buildMapSrc(latNum, lngNum) : null

  return (
    <div className="sp-detail-page">
      <header className="sp-topbar">
        <h1>{detail.name || 'Chi tiết điểm tập kết'}</h1>
        <div className="sp-actions">
          <button type="button" className="btn btn-light" onClick={onBack}>Quay lại</button>
          <button type="button" className="btn btn-primary" onClick={onOpenEdit}>Chỉnh sửa thông tin</button>
        </div>
      </header>

      <section className="sp-panel">
        <div className="sp-section-head">
          <h2>Thông tin điểm tập kết</h2>
        </div>
        <div className="sp-field-grid">
          {['name', 'addressText', 'contactName', 'contactPhone', 'lat', 'lng'].map((key) => (
            <label key={key} className="cm-field">
              <span className="cm-field-label">{LABELS[key]}</span>
              <input className="cm-input sp-readonly" readOnly value={detail[key] ?? ''} />
            </label>
          ))}
          <label className="cm-field sp-full">
            <span className="cm-field-label">{LABELS.note}</span>
            <textarea className="cm-input sp-note-input sp-readonly" readOnly rows={4} value={detail.note ?? ''} />
          </label>
        </div>
      </section>

      <section className="sp-panel">
        <h2>Chiến dịch liên kết</h2>
        <div className="sp-linked-list">
          {detail.campaignLinks?.map((row) => (
            <article key={row.campaignId} className="sp-item-card">
              <div className="sp-campaign-row">
                <strong>{row.campaignName}</strong>
                <span className={`sp-badge ${badgeClass(row.campaignStatus)}`.trim()}>{statusLabel(row.campaignStatus)}</span>
              </div>
            </article>
          ))}
          {!detail.campaignLinks?.length ? <div className="sp-empty">Chưa có chiến dịch liên kết.</div> : null}
        </div>
      </section>

      <section className="sp-panel">
        <h2>Tổng quan tiếp nhận & tồn kho</h2>
        <div className="sp-stock-grid">
          {detail.stockItems?.map((item) => (
            <article key={item.itemId || item.itemName} className="sp-item-card">
              <div className="sp-stock-head">
                <strong>{item.itemName}</strong>
                <span className="sp-total-badge">Tồn: {formatQty(item.qty)} {item.unit}</span>
              </div>
              <div className="sp-alloc-list">
                {(item.allocations || []).map((row) => (
                  <div key={`${item.itemId}-${row.campaignId || row.campaignName}`} className="sp-alloc-row">
                    <div className="sp-alloc-meta">
                      <span className="sp-sub">{row.campaignName}</span>
                      <span className="sp-sub">{formatQty(row.qty)} {item.unit} · {row.percent || 0}%</span>
                    </div>
                    <div className="sp-progress"><span style={{ width: `${Math.max(0, Math.min(100, Number(row.percent || 0)))}%` }} /></div>
                  </div>
                ))}
                {!(item.allocations || []).length ? (
                  <div className="sp-sub">Chưa có phân bổ tồn kho theo chiến dịch.</div>
                ) : null}
              </div>
            </article>
          ))}
          {!detail.stockItems?.length ? <div className="sp-empty">Chưa có tồn kho tại điểm này.</div> : null}
        </div>
      </section>

      <section className="sp-panel">
        <div className="sp-section-head"><h2>Bản đồ vị trí điểm tập kết</h2></div>
        <div className="sp-map-meta-row">
          <div className="sp-map-meta-item"><span>Địa chỉ</span><strong>{safe(detail.addressText)}</strong></div>
          <div className="sp-map-meta-item"><span>Tọa độ</span><strong>{hasCoords ? `${latNum}, ${lngNum}` : '—'}</strong></div>
          <div className="sp-map-meta-item"><span>Volunteer</span><strong>{safe(detail.contactName)}</strong></div>
          <div className="sp-map-meta-item"><span>Số điện thoại</span><strong>{safe(detail.contactPhone)}</strong></div>
        </div>
        {hasCoords ? (
          <>
            <div className="sp-map-frame-wrap">
              <iframe title="Bản đồ vị trí điểm tập kết" loading="lazy" referrerPolicy="no-referrer-when-downgrade" src={mapData.src} />
            </div>
            {!mapData.inVietnam ? (
              <div className="sp-map-note">Tọa độ nằm ngoài phạm vi Việt Nam, bản đồ được giới hạn hiển thị trong lãnh thổ Việt Nam.</div>
            ) : null}
          </>
        ) : (
          <div className="sp-map-note">Điểm tập kết hiện chưa có tọa độ để hiển thị bản đồ.</div>
        )}
      </section>
    </div>
  )
}
