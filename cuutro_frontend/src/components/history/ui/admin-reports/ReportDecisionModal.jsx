import { useEffect, useMemo, useState } from 'react'

export default function ReportDecisionModal({ open, mode, initial, busy, onClose, onSubmit }) {
  const [note, setNote] = useState('')
  const [publicTitle, setPublicTitle] = useState('')
  const [publicSummary, setPublicSummary] = useState('')
  const [featured, setFeatured] = useState('false')

  const meta = useMemo(() => {
    const m = {
      APPROVE: { title: 'Duyệt báo cáo', desc: 'Báo cáo chuyển sang "Đã duyệt" (chưa hiển thị công khai cho người dùng).', cta: 'Duyệt', tone: 'primary' },
      MORE: { title: 'Yêu cầu bổ sung', desc: 'Báo cáo chuyển sang "Cần bổ sung". Người tạo báo cáo sẽ nhận thông báo và nội dung ghi chú để chỉnh sửa và nộp lại.', cta: 'Gửi yêu cầu', tone: 'amber' },
      REJECT: { title: 'Từ chối báo cáo', desc: 'Báo cáo chuyển sang "Bị từ chối".', cta: 'Từ chối', tone: 'red' },
      PUBLISH: { title: 'Công khai báo cáo', desc: 'Báo cáo sẽ hiển thị công khai cho người dùng và khách.', cta: 'Công khai', tone: 'blue' },
      UNPUBLISH: { title: 'Gỡ công khai', desc: 'Báo cáo ẩn khỏi trang người dùng nhưng vẫn lưu nội bộ.', cta: 'Gỡ công khai', tone: 'amber' },
    }
    return m[mode] ?? null
  }, [mode])

  useEffect(() => {
    if (!open) return
    setNote('')
    setPublicTitle(initial?.publicTitle || initial?.title || '')
    setPublicSummary(initial?.publicSummary || initial?.summary || '')
    setFeatured(initial?.featured ? 'true' : 'false')
  }, [open, initial?.featured, initial?.publicSummary, initial?.publicTitle, initial?.summary, initial?.title])

  if (!open || !meta) return null

  return (
    <div className="acr-modalbg" role="dialog" aria-modal="true" onMouseDown={onClose}>
      <div className="acr-modal" onMouseDown={(e) => e.stopPropagation()}>
        <h3>{meta.title}</h3>
        <p className="acr-muted">{meta.desc}</p>

        <div className="acr-field">
          <label>Ghi chú</label>
          <textarea className="acr-textarea" value={note} placeholder="Nhập lý do / ghi chú..." onChange={(e) => setNote(e.target.value)} />
        </div>

        {mode === 'PUBLISH' ? (
          <div>
            <div className="acr-form2">
              <div className="acr-field">
                <label>Tiêu đề public</label>
                <input className="acr-input" value={publicTitle} onChange={(e) => setPublicTitle(e.target.value)} />
              </div>
              <div className="acr-field">
                <label>Báo cáo nổi bật</label>
                <select className="acr-select" value={featured} onChange={(e) => setFeatured(e.target.value)}>
                  <option value="true">Có</option>
                  <option value="false">Không</option>
                </select>
              </div>
            </div>
            <div className="acr-field">
              <label>Mô tả public</label>
              <textarea className="acr-textarea" value={publicSummary} onChange={(e) => setPublicSummary(e.target.value)} />
            </div>
          </div>
        ) : null}

        <div className="acr-foot">
          <button type="button" className="acr-btn light" disabled={busy} onClick={onClose}>
            Hủy
          </button>
          <button
            type="button"
            className={`acr-btn ${meta.tone}`.trim()}
            disabled={busy}
            onClick={() => onSubmit?.({ note: note.trim(), publicTitle: publicTitle.trim(), publicSummary: publicSummary.trim(), featured: featured === 'true' })}
          >
            {meta.cta}
          </button>
        </div>
      </div>
    </div>
  )
}

