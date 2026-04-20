import { useState } from 'react'
import PropTypes from 'prop-types'

function displayFileLabel(value) {
  const raw = String(value || '').trim()
  if (!raw) return ''
  const normalized = raw.split('?')[0].split('#')[0]
  const parts = normalized.split('/')
  return parts[parts.length - 1] || raw
}

function Step4Evidence({
  evidence,
  previews,
  onPickImages,
  onPickDocs,
  onAddDocUrl,
  onRemoveImage,
  onRemoveDoc,
  onOpenPreview,
  onChangeNote,
  uploadingEvidence,
  onBack,
  onNext,
}) {
  const [docUrlDraft, setDocUrlDraft] = useState('')

  const addDocUrl = () => {
    const value = String(docUrlDraft || '').trim()
    if (!value) return
    onAddDocUrl(value)
    setDocUrlDraft('')
  }

  return (
    <>
      <div className="rr-section-title">
        <h2>Đính kèm minh chứng</h2>
      </div>
      <div className="rr-grid">
        <div className="rr-field full">
          <label>Ảnh hiện trường</label>
          <div className="rr-upload-box">
            <div className="rr-upload-head">
              <i className="fa-solid fa-images" />
              <span>Tải ảnh minh chứng</span>
            </div>
            <label className="rr-upload-btn">
              <i className="fa-solid fa-cloud-arrow-up" /> Chọn ảnh
              <input type="file" accept="image/*" multiple onChange={onPickImages} disabled={uploadingEvidence?.image} />
            </label>
            <div className="rr-help">
              {uploadingEvidence?.image
                ? 'Đang upload ảnh...'
                : evidence.imageNames.length
                  ? `Đã chọn ${evidence.imageNames.length} ảnh`
                  : 'Chưa chọn ảnh nào'}
            </div>
            <div className="rr-thumb-grid">
              {evidence.imageNames.map((name, idx) => (
                <div key={`${name}-${idx}`} className="rr-thumb-card">
                  <button className="rr-thumb-remove" type="button" onClick={() => onRemoveImage(idx)}>
                    <i className="fa-solid fa-xmark" />
                  </button>
                  <button className="rr-thumb-btn" type="button" onClick={() => onOpenPreview(idx)}>
                    {previews[idx] ? <img src={previews[idx]} alt={name} /> : <i className="fa-regular fa-image" />}
                  </button>
                  <div className="rr-thumb-cap">{displayFileLabel(name)}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="rr-field full">
          <label>Video / tài liệu bổ sung</label>
          <div className="rr-upload-box">
            <div className="rr-upload-head">
              <i className="fa-solid fa-file-circle-plus" />
              <span>Tải video/tài liệu</span>
            </div>
            <div className="rr-upload-actions">
              <label className="rr-upload-btn">
                <i className="fa-solid fa-folder-open" /> Chọn tệp
                <input type="file" multiple onChange={onPickDocs} disabled={uploadingEvidence?.doc} />
              </label>
              <div className="rr-upload-row">
                <input
                  placeholder="Nhập URL video/tài liệu"
                  value={docUrlDraft}
                  onChange={(e) => setDocUrlDraft(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      addDocUrl()
                    }
                  }}
                />
                <button className="rr-btn rr-btn-light" type="button" onClick={addDocUrl} disabled={uploadingEvidence?.doc}>Thêm URL</button>
              </div>
            </div>
            <div className="rr-help">
              {uploadingEvidence?.doc
                ? 'Đang upload tài liệu...'
                : evidence.docNames.length
                  ? `Đã chọn ${evidence.docNames.length} tệp`
                  : 'Chưa chọn tệp nào'}
            </div>
          </div>
        </div>

        <div className="rr-field full">
          <label>Ghi chú minh chứng</label>
          <textarea value={evidence.note} onChange={(e) => onChangeNote(e.target.value)} placeholder="Ví dụ: ảnh chụp lúc 8h sáng, khu vực ngập sâu 0.8m..." />
        </div>
      </div>

      <div className="rr-review-block">
        <div className="rr-section-title">
          <h2>Tệp đã chọn</h2>
        </div>
        <div className="rr-subcards">
          {!evidence.imageNames.length && !evidence.docNames.length ? (
            <div className="rr-notice">
              <i className="fa-solid fa-circle-info" />
              <div>Chưa có tệp nào. Bạn vẫn có thể tiếp tục nhưng nên có ít nhất 1 ảnh minh chứng.</div>
            </div>
          ) : null}
          {evidence.imageNames.map((name, idx) => (
            <div key={`img-${name}-${idx}`} className="rr-need-card">
              <div className="rr-need-head">
                <strong>{displayFileLabel(name)}</strong>
                <div className="rr-inline">
                  <span className="rr-badge">Ảnh</span>
                  <button className="rr-icon-btn rr-btn-delete" type="button" onClick={() => onRemoveImage(idx)}>
                    <i className="fa-solid fa-xmark" />
                  </button>
                </div>
              </div>
            </div>
          ))}
          {evidence.docNames.map((name, idx) => (
            <div key={`doc-${name}-${idx}`} className="rr-need-card">
              <div className="rr-need-head">
                <strong>{displayFileLabel(name)}</strong>
                <div className="rr-inline">
                  <span className="rr-badge green">Tài liệu</span>
                  <button className="rr-icon-btn rr-btn-delete" type="button" onClick={() => onRemoveDoc(idx)}>
                    <i className="fa-solid fa-xmark" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="rr-actions">
        <button className="rr-btn rr-btn-light" type="button" onClick={onBack}>
          <i className="fa-solid fa-arrow-left" /> Quay lại
        </button>
        <button className="rr-btn rr-btn-primary" type="button" onClick={onNext} disabled={uploadingEvidence?.image || uploadingEvidence?.doc}>
          <i className="fa-solid fa-arrow-right" /> Tiếp tục: Xem lại
        </button>
      </div>
    </>
  )
}

Step4Evidence.propTypes = {
  evidence: PropTypes.object.isRequired,
  previews: PropTypes.array.isRequired,
  onPickImages: PropTypes.func.isRequired,
  onPickDocs: PropTypes.func.isRequired,
  onAddDocUrl: PropTypes.func.isRequired,
  onRemoveImage: PropTypes.func.isRequired,
  onRemoveDoc: PropTypes.func.isRequired,
  onOpenPreview: PropTypes.func.isRequired,
  onChangeNote: PropTypes.func.isRequired,
  uploadingEvidence: PropTypes.shape({
    image: PropTypes.bool,
    doc: PropTypes.bool,
  }),
  onBack: PropTypes.func.isRequired,
  onNext: PropTypes.func.isRequired,
}

export default Step4Evidence

