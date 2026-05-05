import { REPORT_STATUS_META, REPORT_TYPE_LABEL, fmtDateTimeVi, formatBytesMb } from '../../../../features/history/admin-reports/utils/reportUi'

function StatusBadge({ status }) {
  const m = REPORT_STATUS_META[status] ?? { label: status ?? '—', badge: 'bgr' }
  return <span className={`acr-badge ${m.badge}`.trim()}>{m.label}</span>
}

function VisibilityBadge({ visibility }) {
  if (visibility === 'PUBLIC') return <span className="acr-badge bg">Công khai</span>
  return <span className="acr-badge bgr">Nội bộ</span>
}

export default function ReportTable({ items, onOpenDetail, onDelete }) {
  return (
    <div className="acr-table">
      <div className="acr-thead">
        <div>Báo cáo</div>
        <div>Chiến dịch</div>
        <div>Nguồn</div>
        <div>Trạng thái</div>
        <div>Công khai</div>
        <div style={{ textAlign: 'right' }}>Thao tác</div>
      </div>

      {items?.length ? (
        items.map((r) => (
          <div key={r.id} className="acr-row">
            <div>
              <strong>{r.title}</strong>
              <div className="acr-sub">
                {r.versionNo ? `v${r.versionNo}` : '—'}
              </div>
            </div>
            <div>
              <strong>{r.campaignId}</strong>
              <div className="acr-sub">
                {r.pdf?.fileSize ? (
                  <span className="acr-badge bgr">{formatBytesMb(r.pdf.fileSize)}</span>
                ) : (
                  <span className="acr-badge ba">Chưa có PDF</span>
                )}
              </div>
            </div>
            <div>
              <span className={`acr-badge ${r.sourceRole === 'ADMIN' ? 'bb' : 'bg'}`.trim()}>{r.sourceRole}</span>
              <div className="acr-sub">
                {r.createdBy || '—'}
                <br />
                {fmtDateTimeVi(r.createdAt)}
              </div>
            </div>
            <div>
              <StatusBadge status={r.status} />
            </div>
            <div>
              <VisibilityBadge visibility={r.visibility} />
            </div>
            <div className="acr-row-actions">
              <button type="button" className="acr-btn light small" title="Xem" aria-label="Xem" onClick={() => onOpenDetail?.(r.id)}>
                <i className="fa-solid fa-eye" />
              </button>
              <button type="button" className="acr-btn red small" title="Xóa" aria-label="Xóa" onClick={() => onDelete?.(r)}>
                <i className="fa-solid fa-trash" />
              </button>
            </div>
          </div>
        ))
      ) : (
        <div className="acr-empty">
          <div className="acr-empty-illu">
            <svg viewBox="0 0 64 64" fill="none" aria-hidden="true">
              <path d="M14 10h26l10 10v34a4 4 0 0 1-4 4H14a4 4 0 0 1-4-4V14a4 4 0 0 1 4-4Z" stroke="currentColor" strokeWidth="2"/>
              <path d="M40 10v10h10" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/>
              <path d="M20 30h20M20 38h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              <path d="M44.5 43.5l6 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              <circle cx="40" cy="39" r="6" stroke="currentColor" strokeWidth="2"/>
            </svg>
            <b>Không có báo cáo</b>
            <div>Không có báo cáo phù hợp bộ lọc.</div>
          </div>
        </div>
      )}
    </div>
  )
}

