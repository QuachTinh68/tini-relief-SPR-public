import { useState } from 'react'
import { Link } from 'react-router-dom'

import AreaChart from './AreaChart'
import NeedsByKindDonuts from './NeedsByKindDonuts'
import NeedsProgressCard from './NeedsProgressCard'

function moneyVnd(n) {
  const x = Number(n || 0)
  return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(x)
}

function formatDateTime(v) {
  if (!v) return '—'
  try {
    const d = new Date(v)
    if (Number.isNaN(d.getTime())) return String(v)
    return new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium', timeStyle: 'short' }).format(d)
  } catch {
    return String(v)
  }
}

function daysBetween(a, b) {
  try {
    const da = a ? new Date(a) : null
    const db = b ? new Date(b) : null
    if (!da || !db || Number.isNaN(da.getTime()) || Number.isNaN(db.getTime())) return null
    const ms = db.getTime() - da.getTime()
    return Math.max(0, Math.ceil(ms / 86400000))
  } catch {
    return null
  }
}

function statusLabel(status) {
  const s = String(status || '').toUpperCase()
  if (s === 'ARCHIVED') return 'Đã lưu trữ'
  if (s === 'CLOSED') return 'Đã kết thúc'
  if (s === 'READY') return 'Chờ mở'
  if (s === 'FUNDRAISING_OPEN') return 'Đang gây quỹ'
  return s || '—'
}

export default function ClosedCampaignHero(props) {
  const {
    header,
    kpis,
    financeByDay,
    needsByKind,
    canReopen = false,
    reopening = false,
    reopenError = '',
    onReopen,
  } = props
  const backHref = props.backHref ?? '/admin/campaigns'

  const [confirmOpen, setConfirmOpen] = useState(false)
  const status = String(header?.status || '').toUpperCase()
  const opened = header?.openedAt || header?.fundraisingStartAt
  const closed = header?.fundraisingEndAt
  const duration = daysBetween(opened, closed)
  const areaLabel = header?.areaLabel || ''
  const districtLabel = header?.districtLabel || ''
  const categoryLabel = header?.categoryLabel || ''
  const linkedRequestCode = header?.linkedRequestCode || '—'
  const targetAmount = header?.targetAmount
  const verifiedCash = kpis?.verifiedCash
  const donorCount = kpis?.donorCount
  const contributionCount = kpis?.contributionCount
  const volunteerCount = kpis?.volunteerCount
  const stagingPoints = kpis?.stagingPoints

  return (
    <div className="hero">
      <section className="panel" style={{ padding: 18 }}>
        <div className="hero-title">
          <div>
            <h2>{header?.name || '—'}</h2>
            <p className="lead">
              Mã {header?.code || '—'}
              {areaLabel ? ` • ${areaLabel}` : ''}
              {districtLabel ? ` • ${districtLabel}` : ''}
              {categoryLabel ? ` • ${categoryLabel}` : ''}
            </p>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <Link className="btn btn-light" to={backHref}>
              Quay lại
            </Link>
          </div>
        </div>

        <div className="meta-grid">
          <div className="meta-item"><span>Mã chiến dịch</span><strong>{header?.code || '—'}</strong></div>
          <div className="meta-item"><span>Trạng thái</span><strong>{statusLabel(status)}</strong></div>
          <div className="meta-item"><span>Địa bàn</span><strong>{areaLabel || '—'}{districtLabel ? ` • ${districtLabel}` : ''}</strong></div>
          <div className="meta-item"><span>Yêu cầu gốc</span><strong>{linkedRequestCode ? `YC-${linkedRequestCode}` : '—'}</strong></div>
          <div className="meta-item"><span>Mục tiêu</span><strong>{targetAmount == null ? '—' : moneyVnd(targetAmount)}</strong></div>
          <div className="meta-item"><span>Đã nhận</span><strong>{verifiedCash == null ? '—' : moneyVnd(verifiedCash)}</strong></div>
          <div className="meta-item"><span>Người ủng hộ</span><strong>{donorCount == null ? '—' : donorCount}</strong></div>
          <div className="meta-item"><span>Lượt ủng hộ</span><strong>{contributionCount == null ? '—' : contributionCount}</strong></div>
        </div>

        <div className="mini-grid timeline-grid" style={{ marginTop: 10 }}>
          <div className="mini-card">
            <div className="sub">Bắt đầu</div>
            <div style={{ fontWeight: 900 }}>{formatDateTime(opened)}</div>
          </div>
          <div className="mini-card">
            <div className="sub">Kết thúc</div>
            <div style={{ fontWeight: 900 }}>{formatDateTime(closed)}</div>
          </div>
          <div className="mini-card">
            <div className="sub">Số ngày</div>
            <div style={{ fontWeight: 900 }}>{duration == null ? '—' : duration}</div>
          </div>
          <div className="mini-card">
            <div className="sub">Trạng thái chiến dịch</div>
            {canReopen ? (
              <button
                type="button"
                className="btn btn-primary-solid btn-sm"
                onClick={() => setConfirmOpen(true)}
                disabled={reopening}
              >
                {reopening ? 'Đang mở lại…' : 'Mở lại chiến dịch'}
              </button>
            ) : (
              <div style={{ fontWeight: 900 }}>{statusLabel(status)}</div>
            )}
            {reopenError ? <div className="field-error" style={{ marginTop: 8 }}>{reopenError}</div> : null}
          </div>
        </div>

        <div className="split">
          <div className="section-head" style={{ margin: '0 0 10px' }}>
            <div><h2 style={{ fontSize: 18, margin: 0 }}>Tổng quan chốt</h2></div>
          </div>
          <div className="charts-grid" style={{ marginTop: 12 }}>
            <AreaChart title="Tiến độ gây quỹ" points={financeByDay} />
            <NeedsByKindDonuts rows={needsByKind} />
            <NeedsProgressCard rows={needsByKind} />
          </div>
        </div>
      </section>

      {confirmOpen ? (
        <div
          className="modal-backdrop show"
          role="presentation"
          onClick={() => (reopening ? null : setConfirmOpen(false))}
        >
          <div className="success-modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
            <h2 className="success-title" style={{ fontSize: 22, marginBottom: 10 }}>
              Bạn có chắc?
            </h2>
            <p className="success-meta" style={{ textAlign: 'left' }}>
              Hành động này sẽ mở lại chiến dịch và chuyển trạng thái sang <strong>Đang gây quỹ</strong>.
            </p>
            <div className="success-divider" />
            <div className="page-end-actions" style={{ marginTop: 0, maxWidth: 'none' }}>
              <button
                type="button"
                className="btn btn-light"
                disabled={reopening}
                onClick={() => setConfirmOpen(false)}
              >
                Hủy
              </button>
              <button
                type="button"
                className="btn btn-primary-solid"
                disabled={reopening}
                onClick={async () => {
                  try {
                    await onReopen?.()
                    setConfirmOpen(false)
                  } catch {
                    // lỗi đã được xử lý từ container qua reopenError
                  }
                }}
              >
                {reopening ? 'Đang mở lại…' : 'Xác nhận mở lại'}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}

