import { useState } from 'react'
import { resolveMediaUrl } from '../../../../features/admin/campaigns/utils/adminCampaignFormat'

export default function PdfEvidenceAppendixPage({ header, evidenceInPdf = [] }) {
  const list = Array.isArray(evidenceInPdf) ? evidenceInPdf : []
  const items = list.length
    ? list
    : [{ id: 'placeholder', originalName: 'Chưa có tệp nào được chọn cho PDF', mimeType: 'image/*', category: 'Bằng chứng', note: 'Hãy đánh dấu “Trong PDF” ở tab bằng chứng.' }]

  const [brokenIds, setBrokenIds] = useState(() => new Set())
  const markBroken = (id) => setBrokenIds((s) => new Set([...s, id]))

  return (
    <article className="pdf-page evidence-page print-evidence-appendix">
      <div className="section-head" style={{ marginBottom: 18 }}>
        <div>
          <h2 style={{ margin: '0 0 6px' }}>Phụ lục ảnh / video minh chứng</h2>
          <p className="lead">Tổng {items.length} tệp được chọn để đi kèm báo cáo PDF của chiến dịch {header?.code || '—'}.</p>
        </div>
        <span className="badge violet">Phụ lục minh chứng</span>
      </div>

      <div className="gallery-board">
        {items.map((ev) => {
          const isVideo = String(ev.mimeType || '').toLowerCase().startsWith('video/')
          const src = resolveMediaUrl(ev.fileUrl)
          const isBroken = brokenIds.has(ev.id)
          return (
            <article key={ev.id} className="gallery-tile">
              <div className="thumb">
                {src && !isBroken
                  ? (isVideo ? <video src={src} muted controls onError={() => markBroken(ev.id)} /> : <img src={src} alt={ev.originalName || 'minh chung'} onError={() => markBroken(ev.id)} />)
                  : <div className="placeholder-emoji">{isVideo ? '🎬' : '📷'}</div>}
              </div>
              <div className="meta">
                <strong style={{ display: 'block', marginBottom: 6 }}>{ev.originalName || '—'}</strong>
                <div className="sub">{ev.category || '—'}</div>
                <div className="sub" style={{ marginTop: 6 }}>{ev.note || 'Không có mô tả bổ sung'}</div>
              </div>
            </article>
          )
        })}
      </div>
    </article>
  )
}

