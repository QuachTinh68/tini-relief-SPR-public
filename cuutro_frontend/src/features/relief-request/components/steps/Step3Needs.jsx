import PropTypes from 'prop-types'
import { useEffect, useMemo, useRef, useState } from 'react'

import { searchReliefVatPham } from '../../api/reliefRequestApi'

function formatQtyDisplay(raw) {
  const digitsOnly = String(raw ?? '').replace(/[^\d]/g, '')
  if (!digitsOnly) return '0'
  const n = Number(digitsOnly)
  if (!Number.isFinite(n)) return digitsOnly
  return new Intl.NumberFormat('vi-VN').format(n)
}

function kindLabel(kind) {
  if (kind === 'CASH') return 'Tiền'
  if (kind === 'ITEM') return 'Hiện vật'
  if (kind === 'ASSET') return 'Tài sản'
  if (kind === 'HUMAN') return 'Nhân lực'
  if (kind === 'SERVICE') return 'Dịch vụ'
  return 'Khác'
}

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
  onPickCatalogItem,
  needs,
  onAddOrUpdate,
  onEdit,
  onRemove,
  editingIndex,
  onBack,
  onNext,
}) {
  const [deleteDialog, setDeleteDialog] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [nameSuggestions, setNameSuggestions] = useState([])
  const [nameSuggestLoading, setNameSuggestLoading] = useState(false)
  const [nameSuggestIndex, setNameSuggestIndex] = useState(-1)
  const nameBlurTimerRef = useRef(null)

  const deleteItem = useMemo(() => {
    const idx = deleteDialog?.idx
    if (idx == null) return null
    return needs?.[idx] || null
  }, [deleteDialog?.idx, needs])

  const openDeleteDialog = (idx) => {
    setDeleting(false)
    setDeleteDialog({ idx })
  }

  const closeDeleteDialog = () => {
    if (deleting) return
    setDeleteDialog(null)
  }

  const confirmDelete = async () => {
    if (deleteDialog?.idx == null) return
    setDeleting(true)
    try {
      await Promise.resolve(onRemove(deleteDialog.idx))
      setDeleteDialog(null)
    } finally {
      setDeleting(false)
    }
  }

  useEffect(() => {
    if (form.kind === 'CASH') {
      setNameSuggestions([])
      return undefined
    }
    const q = String(form.name || '').trim()
    const timer = window.setTimeout(async () => {
      setNameSuggestLoading(true)
      try {
        const rows = await searchReliefVatPham(q, form.kind, 20)
        setNameSuggestions(Array.isArray(rows) ? rows : [])
        setNameSuggestIndex(-1)
      } catch {
        setNameSuggestions([])
      } finally {
        setNameSuggestLoading(false)
      }
    }, q ? 280 : 0)
    return () => window.clearTimeout(timer)
  }, [form.kind, form.name])

  useEffect(() => {
    if (!deleteDialog) return undefined
    const onKeyDown = (e) => {
      if (e.key === 'Escape') closeDeleteDialog()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deleteDialog])

  return (
    <>
      <div className="rr-review-block rr-review-block--first">
        <div className="rr-section-title">
          <h2>Danh sách đã khai báo</h2>
        </div>
        {!needs.length ? (
          <div className="rr-notice">
            <i className="fa-solid fa-circle-info" />
            <div>Chưa có hạng mục nào. Bạn nên thêm ít nhất 1 nhu cầu để admin có cơ sở xác minh và mở chiến dịch.</div>
          </div>
        ) : (
          <div className="rr-needs-table-wrap">
            <table className="rr-needs-table">
              <thead>
                <tr>
                  <th>Tên hạng mục</th>
                  <th>Loại</th>
                  <th className="rr-col-num">Số lượng / Giá trị</th>
                  <th>Đơn vị</th>
                  <th>Ghi chú</th>
                  <th className="rr-col-actions">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {needs.map((item, idx) => (
                  <tr key={`${item.kind}-${item.name}-${idx}`}>
                    <td className="rr-need-name">{item.name}</td>
                    <td><span className="rr-badge">{kindLabel(item.kind)}</span></td>
                    <td className="rr-col-num">{formatQtyDisplay(item.qty)}</td>
                    <td>{item.unit || '—'}</td>
                    <td className="rr-need-note">{item.note || '—'}</td>
                    <td className="rr-col-actions">
                      <div className="rr-inline rr-inline-actions">
                        <button className="rr-icon-btn rr-btn-edit" type="button" onClick={() => onEdit(idx)} title="Chỉnh sửa">
                          <i className="fas fa-pen" />
                        </button>
                        <button className="rr-icon-btn rr-btn-delete" type="button" onClick={() => openDeleteDialog(idx)} title="Xóa">
                          <i className="fa-solid fa-trash" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="rr-section-title rr-section-title--with-action">
        <h2>Thêm hạng mục nhu cầu</h2>
        <button className="rr-btn rr-btn-orange" type="button" onClick={onAddOrUpdate}>
          <i className={`fa-solid ${editingIndex >= 0 ? 'fa-floppy-disk' : 'fa-plus'}`} /> {editingIndex >= 0 ? 'Lưu chỉnh sửa' : 'Thêm hạng mục'}
        </button>
      </div>
      <p className="rr-help rr-form-hint">Gợi ý: nếu cùng loại hàng đã có, hệ thống có thể gợi ý gộp số lượng.</p>
      <div className="rr-grid">
        <div className="rr-field">
          <label>Loại nhu cầu</label>
          <select value={form.kind} onChange={(e) => onFormChange('kind', e.target.value)}>
            <option value="CASH">Tiền</option>
            <option value="ITEM">Hiện vật</option>
            <option value="SERVICE">Khác</option>
          </select>
        </div>
        <div className="rr-field">
          <label>Tên hạng mục</label>
          {form.kind === 'CASH' ? (
            <input
              value={form.name}
              onChange={(e) => onFormChange('name', e.target.value)}
              placeholder="Ví dụ: Quỹ mua nhu yếu phẩm khẩn cấp..."
            />
          ) : (
            <div className="rr-address-suggest-wrap">
              <input
                value={form.name}
                autoComplete="off"
                role="combobox"
                aria-expanded={nameSuggestions.length > 0 || nameSuggestLoading}
                aria-controls="rr-need-name-suggest-listbox"
                aria-autocomplete="list"
                onChange={(e) => onFormChange('name', e.target.value)}
                onFocus={() => {
                  if (nameBlurTimerRef.current) window.clearTimeout(nameBlurTimerRef.current)
                }}
                onBlur={() => {
                  nameBlurTimerRef.current = window.setTimeout(() => {
                    setNameSuggestions([])
                    setNameSuggestIndex(-1)
                  }, 200)
                }}
                onKeyDown={(e) => {
                  if (e.key === 'ArrowDown') {
                    if (!nameSuggestions.length) return
                    e.preventDefault()
                    setNameSuggestIndex((i) => Math.min(nameSuggestions.length - 1, i < 0 ? 0 : i + 1))
                    return
                  }
                  if (e.key === 'ArrowUp') {
                    if (!nameSuggestions.length) return
                    e.preventDefault()
                    setNameSuggestIndex((i) => Math.max(0, (i < 0 ? 0 : i) - 1))
                    return
                  }
                  if (e.key === 'Escape') {
                    setNameSuggestions([])
                    setNameSuggestIndex(-1)
                    return
                  }
                  if (e.key === 'Enter' && nameSuggestIndex >= 0 && nameSuggestions[nameSuggestIndex]) {
                    e.preventDefault()
                    onPickCatalogItem?.(nameSuggestions[nameSuggestIndex])
                    setNameSuggestions([])
                    setNameSuggestIndex(-1)
                  }
                }}
                placeholder="Ví dụ: Gạo tẻ, Chuyến xe tải..."
              />
              {(nameSuggestions.length > 0 || nameSuggestLoading) ? (
                <ul id="rr-need-name-suggest-listbox" className="rr-address-suggest-list" role="listbox">
                  {nameSuggestLoading && !nameSuggestions.length ? (
                    <li className="rr-address-suggest-item" role="option" aria-disabled>
                      <span className="rr-address-suggest-text">
                        <span className="rr-address-suggest-title">Đang tải danh mục…</span>
                      </span>
                    </li>
                  ) : null}
                  {nameSuggestions.map((item, idx) => (
                    <li key={item.vatPhamId || item.name}>
                      <button
                        type="button"
                        className={`rr-address-suggest-item${idx === nameSuggestIndex ? ' is-active' : ''}`}
                        role="option"
                        aria-selected={idx === nameSuggestIndex}
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => {
                          onPickCatalogItem?.(item)
                          setNameSuggestions([])
                          setNameSuggestIndex(-1)
                        }}
                      >
                        <i className="fa-solid fa-box" aria-hidden />
                        <span className="rr-address-suggest-text">
                          <span className="rr-address-suggest-title">{item.name}</span>
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          )}
          {form.vatPhamId ? (
            <div className="rr-help">
              <i className="fa-solid fa-circle-check" style={{ color: '#16a34a' }} /> Đã chọn từ danh mục chuẩn
            </div>
          ) : null}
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
        <button className="rr-btn rr-btn-light" type="button" onClick={onBack}>
          <i className="fa-solid fa-arrow-left" /> Quay lại
        </button>
        <button className="rr-btn rr-btn-primary" type="button" onClick={onNext}>
          <i className="fa-solid fa-arrow-right" /> Tiếp tục
        </button>
      </div>

      {deleteDialog ? (
        <div className="rr-modal-backdrop" role="presentation" onClick={closeDeleteDialog}>
          <div
            className="rr-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Xác nhận xóa"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="rr-modal-head">
              <div className="rr-modal-icon" aria-hidden>
                <i className="fa-solid fa-triangle-exclamation" />
              </div>
              <div>
                <div className="rr-modal-title">Xác nhận xóa</div>
                <div className="rr-modal-sub">
                  Bạn có chắc chắn muốn xóa hạng mục <strong>{deleteItem?.name || 'này'}</strong>?
                </div>
              </div>
            </div>
            <div className="rr-modal-body">
              <div className="rr-modal-warning">Hành động này không thể hoàn tác.</div>
            </div>
            <div className="rr-modal-actions">
              <button className="rr-btn rr-btn-light" type="button" onClick={closeDeleteDialog} disabled={deleting}>
                Hủy
              </button>
              <button className="rr-btn rr-btn-danger" type="button" onClick={confirmDelete} disabled={deleting}>
                <i className={`fa-solid ${deleting ? 'fa-spinner fa-spin' : 'fa-trash'}`} /> Xóa
              </button>
            </div>
          </div>
        </div>
      ) : null}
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
  onPickCatalogItem: PropTypes.func,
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

