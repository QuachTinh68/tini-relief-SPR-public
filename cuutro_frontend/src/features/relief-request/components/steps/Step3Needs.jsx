import PropTypes from 'prop-types'

function Step3Needs({
  form,
  qtyDisplayValue,
  qtyError,
  onFormChange,
  onQtyFocus,
  onQtyBlur,
  moneyHints,
  moneyPreview,
  onPickMoneyHint,
  needs,
  onAddOrUpdate,
  onEdit,
  onRemove,
  editingIndex,
  onBack,
  onNext,
}) {
  return (
    <>
      <div className="rr-section-title">
        <h2>Thêm hạng mục nhu cầu</h2>
      </div>
      <div className="rr-grid">
        <div className="rr-field">
          <label>Loại nhu cầu</label>
          <select value={form.kind} onChange={(e) => onFormChange('kind', e.target.value)}>
            <option value="CASH">Tiền / ngân sách</option>
            <option value="ITEM">Hiện vật</option>
            <option value="SERVICE">Dịch vụ</option>
            <option value="ASSET">Tài sản mượn</option>
            <option value="HUMAN">Nhân lực hỗ trợ</option>
          </select>
        </div>
        <div className="rr-field">
          <label>Tên hạng mục</label>
          <input value={form.name} onChange={(e) => onFormChange('name', e.target.value)} placeholder="Ví dụ: Gạo tẻ, Chuyến xe tải..." />
        </div>
        <div className="rr-field">
          <label>{form.kind === 'CASH' ? 'Giá trị' : 'Số lượng'}</label>
          <input
            type="text"
            inputMode="numeric"
            autoComplete="off"
            className={qtyError ? 'rr-input-error' : ''}
            value={qtyDisplayValue}
            onChange={(e) => onFormChange('qty', e.target.value.replace(/[^\d]/g, ''))}
            onFocus={onQtyFocus}
            onBlur={onQtyBlur}
            placeholder={form.kind === 'CASH' ? 'Ví dụ: 100,000,000' : 'Ví dụ: 3,000'}
          />
          {qtyError ? <div className="rr-error-text">{qtyError}</div> : null}
          <div className="rr-money-preview">{moneyPreview}</div>
          <div className="rr-money-hints">
            {moneyHints.map((hint) => (
              <button key={hint} type="button" className="rr-money-chip" onClick={() => onPickMoneyHint(hint)}>
                {Number(hint).toLocaleString('en-US')}
              </button>
            ))}
          </div>
        </div>
        <div className="rr-field">
          <label>Đơn vị</label>
          <input value={form.unit} onChange={(e) => onFormChange('unit', e.target.value)} readOnly={form.kind === 'CASH'} placeholder={form.kind === 'CASH' ? 'VNĐ' : 'kg, thùng, chuyến...'} />
        </div>
        <div className="rr-field full">
          <label>Ghi chú</label>
          <input value={form.note} onChange={(e) => onFormChange('note', e.target.value)} placeholder="Chất lượng, hạn dùng, mục đích sử dụng..." />
        </div>
      </div>
      <div className="rr-actions">
        <div className="rr-help">Gợi ý: nếu cùng loại hàng đã có, hệ thống có thể gợi ý gộp số lượng.</div>
        <button className="rr-btn rr-btn-primary" type="button" onClick={onAddOrUpdate}>
          <i className={`fa-solid ${editingIndex >= 0 ? 'fa-floppy-disk' : 'fa-plus'}`} /> {editingIndex >= 0 ? 'Lưu chỉnh sửa' : 'Thêm hạng mục'}
        </button>
      </div>

      <div className="rr-review-block">
        <div className="rr-section-title">
          <h2>Danh sách đã khai báo</h2>
        </div>
        <div className="rr-subcards">
          {!needs.length ? (
            <div className="rr-notice">
              <i className="fa-solid fa-circle-info" />
              <div>Chưa có hạng mục nào. Bạn nên thêm ít nhất 1 nhu cầu để admin có cơ sở xác minh và mở chiến dịch.</div>
            </div>
          ) : (
            needs.map((item, idx) => (
              <div key={`${item.kind}-${item.name}-${idx}`} className="rr-need-card">
                <div className="rr-need-head">
                  <div>
                    <strong>{item.name}</strong>
                    <div className="rr-help">
                      {item.kind} - {item.qty} {item.unit}
                    </div>
                  </div>
                  <span className="rr-badge">{item.kind}</span>
                </div>
                <div className="rr-two-col-note">
                  <div className="rr-help">Ghi chú: {item.note || '-'}</div>
                  <div className="rr-help">Đơn vị: {item.unit || '-'}</div>
                  <div className="rr-inline">
                    <button className="rr-icon-btn rr-btn-edit" type="button" onClick={() => onEdit(idx)} title="Chỉnh sửa">
                      <i className="fas fa-pen" />
                    </button>
                    <button className="rr-icon-btn rr-btn-delete" type="button" onClick={() => onRemove(idx)} title="Xóa">
                      <i className="fa-solid fa-trash" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="rr-actions">
        <button className="rr-btn rr-btn-light" type="button" onClick={onBack}>
          <i className="fa-solid fa-arrow-left" /> Quay lại
        </button>
        <button className="rr-btn rr-btn-primary" type="button" onClick={onNext}>
          <i className="fa-solid fa-arrow-right" /> Tiếp tục: Minh chứng
        </button>
      </div>
    </>
  )
}

Step3Needs.propTypes = {
  form: PropTypes.object.isRequired,
  qtyDisplayValue: PropTypes.string.isRequired,
  qtyError: PropTypes.string,
  onFormChange: PropTypes.func.isRequired,
  onQtyFocus: PropTypes.func.isRequired,
  onQtyBlur: PropTypes.func.isRequired,
  moneyHints: PropTypes.array.isRequired,
  moneyPreview: PropTypes.string.isRequired,
  onPickMoneyHint: PropTypes.func.isRequired,
  needs: PropTypes.array.isRequired,
  onAddOrUpdate: PropTypes.func.isRequired,
  onEdit: PropTypes.func.isRequired,
  onRemove: PropTypes.func.isRequired,
  editingIndex: PropTypes.number.isRequired,
  onBack: PropTypes.func.isRequired,
  onNext: PropTypes.func.isRequired,
}

Step3Needs.defaultProps = {
  qtyError: '',
}

export default Step3Needs

