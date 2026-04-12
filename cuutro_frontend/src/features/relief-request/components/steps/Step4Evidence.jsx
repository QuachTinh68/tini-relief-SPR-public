import PropTypes from 'prop-types'

function Step4Evidence({
  evidence,
  previews,
  onPickImages,
  onPickDocs,
  onRemoveImage,
  onRemoveDoc,
  onOpenPreview,
  onChangeNote,
  onBack,
  onNext,
}) {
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
              <input type="file" accept="image/*" multiple onChange={onPickImages} />
            </label>
            <div className="rr-help">{evidence.imageNames.length ? `Đã chọn ${evidence.imageNames.length} ảnh` : 'Chưa chọn ảnh nào'}</div>
            <div className="rr-thumb-grid">
              {evidence.imageNames.map((name, idx) => (
                <div key={`${name}-${idx}`} className="rr-thumb-card">
                  <button className="rr-thumb-remove" type="button" onClick={() => onRemoveImage(idx)}>
                    <i className="fa-solid fa-xmark" />
                  </button>
                  <button className="rr-thumb-btn" type="button" onClick={() => onOpenPreview(idx)}>
                    {previews[idx] ? <img src={previews[idx]} alt={name} /> : <i className="fa-regular fa-image" />}
                  </button>
                  <div className="rr-thumb-cap">{name}</div>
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
            <label className="rr-upload-btn">
              <i className="fa-solid fa-folder-open" /> Chọn tệp
              <input type="file" multiple onChange={onPickDocs} />
            </label>
            <div className="rr-help">{evidence.docNames.length ? `Đã chọn ${evidence.docNames.length} tệp` : 'Chưa chọn tệp nào'}</div>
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
                <strong>{name}</strong>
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
                <strong>{name}</strong>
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
        <button className="rr-btn rr-btn-primary" type="button" onClick={onNext}>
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
  onRemoveImage: PropTypes.func.isRequired,
  onRemoveDoc: PropTypes.func.isRequired,
  onOpenPreview: PropTypes.func.isRequired,
  onChangeNote: PropTypes.func.isRequired,
  onBack: PropTypes.func.isRequired,
  onNext: PropTypes.func.isRequired,
}

export default Step4Evidence

