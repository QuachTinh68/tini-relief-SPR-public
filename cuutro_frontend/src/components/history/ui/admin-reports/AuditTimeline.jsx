import { fmtDateTimeVi } from '../../../../features/history/admin-reports/utils/reportUi'

export default function AuditTimeline({ items }) {
  return (
    <div className="acr-timeline">
      {(items ?? []).map((a, idx) => (
        <div key={`${a.atTime ?? idx}`} className="acr-event">
          <time>{fmtDateTimeVi(a.atTime)}</time>
          <div>
            <b>{a.action}</b>
            <p>
              {(a.actorName ? `${a.actorName} · ` : '')}
              {a.note || '—'}
            </p>
          </div>
        </div>
      ))}
      {!items?.length ? <div className="acr-empty">Chưa có lịch sử xử lý.</div> : null}
    </div>
  )
}

