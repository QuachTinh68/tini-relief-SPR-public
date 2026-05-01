import { useState } from 'react'
import { resolveMediaUrl } from '../../../../features/admin/campaigns/utils/adminCampaignFormat'

function mediaTypeFromMime(mime) {
  const s = String(mime || '').toLowerCase()
  if (s.startsWith('video/')) return 'video'
  return 'image'
}

export default function EvidenceGrid({ items, onTogglePublic, onTogglePdf, onSetFeatured, onEdit, onDelete }) {
  const list = Array.isArray(items) ? items : []
  if (!list.length) return <div className="empty" style={{ gridColumn: '1/-1' }}>Chưa có bằng chứng nào phù hợp bộ lọc hiện tại.</div>

  const [brokenIds, setBrokenIds] = useState(() => new Set())
  const markBroken = (id) => setBrokenIds((s) => new Set([...s, id]))

  return (
    <div className="evidence-grid">
      {list.map((ev) => {
        const type = mediaTypeFromMime(ev.mimeType)
        const src = resolveMediaUrl(ev.fileUrl)
        const isBroken = brokenIds.has(ev.id)
        return (
          <article key={ev.id} className="evidence-card">
            <div className="evidence-media">
              {src && !isBroken ? (
                type === 'video'
                  ? (
                    <>
                      <video src={src} muted controls onError={() => markBroken(ev.id)} />
                      <div className="video-chip">VIDEO</div>
                    </>
                  )
                  : (<img src={src} alt={ev.originalName || 'evidence'} onError={() => markBroken(ev.id)} />)
              ) : (
                <div className="placeholder-emoji">{type === 'video' ? '🎬' : '📷'}</div>
              )}
            </div>
            <div className="card-body">
              <strong style={{ display: 'block', marginBottom: 6 }}>{ev.originalName || '—'}</strong>
              <div className="sub">{ev.note || 'Chưa có ghi chú'}</div>
              <div className="gallery-footer">
                <div className="gallery-actions">
                  <button className="btn btn-light btn-xs" onClick={() => onTogglePdf(ev)}>{ev.inReportPdf ? 'Bỏ khỏi PDF' : 'Đưa vào PDF'}</button>
                </div>
                <div className="gallery-actions">
                  <button className="btn btn-red btn-xs" onClick={() => onDelete(ev)}>Xóa</button>
                </div>
              </div>
            </div>
          </article>
        )
      })}
    </div>
  )
}

