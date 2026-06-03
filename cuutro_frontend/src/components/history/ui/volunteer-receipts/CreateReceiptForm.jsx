import { useMemo, useState } from 'react'
import PropTypes from 'prop-types'

import FormField from '../../../common/form/FormField'
import { validateOnsiteDonationForm } from '../../../../features/history/volunteer-receipts/utils/onsiteDonationForm'

function normalizeVietnamPhone(raw) {
  const s = String(raw ?? '').trim()
  if (!s) return ''
  const compact = s.replace(/[\s.-]/g, '')
  if (!compact) return ''
  if (compact.startsWith('+84')) return `0${compact.slice(3)}`
  if (compact.startsWith('84')) return `0${compact.slice(2)}`
  return compact
}

function isValidVietnamPhone(raw) {
  const original = String(raw ?? '').trim()
  if (!original) return false
  if (!/^[+0-9][0-9\s.-]*$/.test(original)) return false
  const normalized = normalizeVietnamPhone(raw)
  return /^(03|05|07|08|09)\d{8}$/.test(normalized)
}

function digitsOnly(raw) {
  return String(raw ?? '').replace(/[^\d]/g, '')
}

function formatNumberVi(raw) {
  const d = digitsOnly(raw)
  if (!d) return ''
  const n = Number(d)
  if (!Number.isFinite(n)) return ''
  return new Intl.NumberFormat('vi-VN').format(n)
}

function toInputDateTimeLocal(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  const pad = (n) => String(n).padStart(2, '0')
  const yyyy = d.getFullYear()
  const mm = pad(d.getMonth() + 1)
  const dd = pad(d.getDate())
  const hh = pad(d.getHours())
  const mi = pad(d.getMinutes())
  return `${yyyy}-${mm}-${dd}T${hh}:${mi}`
}

export default function CreateReceiptForm({
  form,
  campaignOptions,
  pointOptions,
  needOptions,
  onChange,
  onAddItem,
  onRemoveItem,
  onChangeItem,
  onCancel,
  onReset,
  onSubmit,
  submitting,
}) {
  const [phoneTouched, setPhoneTouched] = useState(false)
  const [editingQtyKey, setEditingQtyKey] = useState(null)

  const needById = useMemo(() => {
    const m = new Map()
    ;(Array.isArray(needOptions) ? needOptions : []).forEach((n) => {
      if (n?.needId) m.set(String(n.needId), n)
    })
    return m
  }, [needOptions])

  const allowedKinds = useMemo(() => {
    const set = new Set()
    ;(Array.isArray(needOptions) ? needOptions : []).forEach((n) => {
      const k = n?.kind ? String(n.kind).toUpperCase() : ''
      if (k) set.add(k)
    })
    return Array.from(set)
  }, [needOptions])

  const firstCashNeed = useMemo(() => {
    return (Array.isArray(needOptions) ? needOptions : []).find((n) => String(n?.kind || '').toUpperCase() === 'CASH') || null
  }, [needOptions])

  const phoneErr = useMemo(() => {
    const raw = String(form?.donorPhone || '')
    if (!raw.trim()) return 'Vui lòng nhập số điện thoại.'
    if (!isValidVietnamPhone(raw)) return 'Số điện thoại không hợp lệ (VD: 0901234567 hoặc +84901234567).'
    return ''
  }, [form?.donorPhone])

  const formValidationErr = useMemo(
    () => validateOnsiteDonationForm(form, needOptions),
    [form, needOptions],
  )

  const canSubmit = !submitting && !formValidationErr && (!phoneTouched || !phoneErr)

  return (
    <section className="panel">
      <div className="section-head">
        <div>
          <h2>Tạo phiếu tiếp nhận tại điểm tập kết</h2>
        </div>
        <button className="btn btn-light" type="button" onClick={onCancel} disabled={submitting}>
          <i className="fa-solid fa-arrow-left" aria-hidden /> Quay lại danh sách
        </button>
      </div>

      <div className="form-grid">
        <FormField label="Chiến dịch" htmlFor="vr-campaign">
          <select
            id="vr-campaign"
            value={form.campaignId || ''}
            onChange={(e) => onChange({ campaignId: e.target.value })}
            disabled={submitting}
          >
            <option value="">Chọn chiến dịch…</option>
            {campaignOptions.map((c) => (
              <option key={c.campaignId} value={c.campaignId}>{c.name}</option>
            ))}
          </select>
        </FormField>
        <FormField label="Điểm tiếp nhận" htmlFor="vr-point">
          <select
            id="vr-point"
            value={form.pointId || ''}
            onChange={(e) => onChange({ pointId: e.target.value })}
            disabled={submitting}
          >
            <option value="">Chọn điểm tập kết…</option>
            {pointOptions.map((p) => (
              <option key={p.pointId} value={p.pointId}>{p.name}</option>
            ))}
          </select>
        </FormField>
        <FormField label="Người đóng góp" htmlFor="vr-donor">
          <input
            id="vr-donor"
            value={form.donorName || ''}
            placeholder="Tên cá nhân/tổ chức"
            onChange={(e) => onChange({ donorName: e.target.value })}
            disabled={submitting}
          />
        </FormField>
        <FormField label="Số điện thoại" htmlFor="vr-phone" className={phoneTouched && phoneErr ? 'invalid' : ''}>
          <input
            id="vr-phone"
            value={form.donorPhone || ''}
            placeholder="090..."
            onChange={(e) => onChange({ donorPhone: e.target.value })}
            onBlur={() => setPhoneTouched(true)}
            disabled={submitting}
          />
          {phoneTouched && phoneErr ? <div className="field-error">{phoneErr}</div> : null}
        </FormField>
        <FormField label="Thời điểm nhận" htmlFor="vr-receivedAt">
          <input
            id="vr-receivedAt"
            type="datetime-local"
            value={toInputDateTimeLocal(form.receivedAt)}
            onChange={(e) => onChange({ receivedAt: e.target.value })}
            disabled={submitting}
          />
        </FormField>
        <div className="field" style={{ gridColumn: '1/-1' }}>
          <label htmlFor="vr-note">Ghi chú tiếp nhận</label>
          <textarea
            id="vr-note"
            value={form.note || ''}
            placeholder="Ghi tình trạng giao hàng, người giao, chênh lệch, điều kiện bảo quản..."
            onChange={(e) => onChange({ note: e.target.value })}
            disabled={submitting}
          />
        </div>
      </div>

      <div style={{ marginTop: 16 }}>
        <div className="section-head">
          <div>
            <h2>Hạng mục thực nhận</h2>
            <p>Thêm từng vật phẩm/tài sản/dịch vụ được giao tại điểm.</p>
          </div>
          <button className="btn btn-light" type="button" onClick={onAddItem} disabled={submitting}>
            <i className="fa-solid fa-plus" aria-hidden /> Thêm hạng mục
          </button>
        </div>

        <div className="receipt-items">
          {form.items.length === 0 ? (
            <div className="empty">Chưa có hạng mục nào. Nhấn “Thêm hạng mục” để bắt đầu.</div>
          ) : null}
          {form.items.map((it, idx) => (
            <div className="receipt-item-row" key={it.clientId}>
              <div className="field">
                <label>Loại</label>
                <select
                  value={it.kind}
                  onChange={(e) => {
                    const nextKind = e.target.value
                    if (nextKind === 'CASH') {
                      const cashNeedId = firstCashNeed?.needId ? String(firstCashNeed.needId) : ''
                      onChangeItem(idx, {
                        kind: nextKind,
                        needId: cashNeedId,
                        vatPhamId: '',
                        name: 'Tiền mặt',
                        unit: 'VNĐ',
                        mode: 'DONATE',
                        expectedReturnAt: '',
                        receivedQty: '',
                      })
                      return
                    }
                    onChangeItem(idx, { kind: nextKind })
                  }}
                  disabled={submitting || !form.campaignId || allowedKinds.length === 0}
                >
                  {!form.campaignId ? (
                    <option value="">Vui lòng chọn chiến dịch trước…</option>
                  ) : allowedKinds.length === 0 ? (
                    <option value="">Chiến dịch chưa có nhu cầu mở…</option>
                  ) : null}
                  {allowedKinds.includes('ITEM') ? <option value="ITEM">Hiện vật</option> : null}
                  {allowedKinds.includes('ASSET') ? <option value="ASSET">Tài sản</option> : null}
                  {allowedKinds.includes('SERVICE') ? <option value="SERVICE">Dịch vụ</option> : null}
                  {allowedKinds.includes('CASH') ? <option value="CASH">Tiền mặt</option> : null}
                </select>
              </div>
              <div className="field">
                <label>Tên hạng mục</label>
                {it.kind === 'CASH' ? (
                  <input value={it.name} disabled />
                ) : (
                  <select
                    value={it.needId || ''}
                    onChange={(e) => {
                      const nextNeedId = e.target.value
                      const n = needById.get(String(nextNeedId))
                      onChangeItem(idx, {
                        needId: nextNeedId,
                        kind: n?.kind || it.kind,
                        vatPhamId: n?.vatPhamId || '',
                        name: n?.name || '',
                        unit: n?.unit || '',
                      })
                    }}
                    disabled={submitting || !form.campaignId}
                  >
                    <option value="">{form.campaignId ? 'Chọn hạng mục của chiến dịch…' : 'Vui lòng chọn chiến dịch trước…'}</option>
                    {needOptions
                      .filter((n) => n?.kind === it.kind)
                      .map((n) => (
                        <option key={n.needId} value={n.needId}>
                          {n.name}
                        </option>
                      ))}
                  </select>
                )}
              </div>
              <div className="field">
                <label>{it.kind === 'CASH' ? 'Số tiền' : 'Số lượng'}</label>
                <input
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  value={editingQtyKey === it.clientId ? digitsOnly(it.receivedQty) : formatNumberVi(it.receivedQty)}
                  onChange={(e) => onChangeItem(idx, { receivedQty: digitsOnly(e.target.value) })}
                  onFocus={() => setEditingQtyKey(it.clientId)}
                  onBlur={() => setEditingQtyKey(null)}
                  onKeyDown={(e) => {
                    // Chặn nhập chữ/ký tự không phải số (vẫn cho phép phím điều hướng/xóa).
                    if (e.ctrlKey || e.metaKey || e.altKey) return
                    const allowed = [
                      'Backspace',
                      'Delete',
                      'Tab',
                      'Enter',
                      'Escape',
                      'ArrowLeft',
                      'ArrowRight',
                      'ArrowUp',
                      'ArrowDown',
                      'Home',
                      'End',
                    ]
                    if (allowed.includes(e.key)) return
                    if (/^\d$/.test(e.key)) return
                    e.preventDefault()
                  }}
                  onPaste={(e) => {
                    e.preventDefault()
                    const text = e.clipboardData?.getData('text') || ''
                    onChangeItem(idx, { receivedQty: digitsOnly(text) })
                  }}
                  disabled={submitting}
                />
              </div>
              <div className="field">
                <label>Đơn vị</label>
                <input value={it.unit} onChange={(e) => onChangeItem(idx, { unit: e.target.value })} disabled={submitting || it.kind === 'CASH'} />
              </div>
              <div className="field" style={{ gridColumn: '1/-1' }}>
                <label>Ghi chú tình trạng</label>
                <input
                  value={it.conditionNote}
                  onChange={(e) => onChangeItem(idx, { conditionNote: e.target.value })}
                  disabled={submitting}
                />
              </div>
              <div className="receipt-item-row-actions">
                <button className="btn btn-light btn-sm" type="button" onClick={() => onRemoveItem(idx)} disabled={submitting}>
                  <i className="fa-solid fa-trash" aria-hidden /> Xóa
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="page-actions">
        <button className="btn btn-light" type="button" onClick={onCancel} disabled={submitting}>Hủy</button>
        <button className="btn btn-light" type="button" onClick={onReset} disabled={submitting}>
          <i className="fa-solid fa-rotate-left" aria-hidden /> Làm mới
        </button>
        <button
          className="btn btn-primary"
          type="button"
          onClick={() => {
            setPhoneTouched(true)
            if (phoneErr || formValidationErr) return
            onSubmit()
          }}
          disabled={!canSubmit}
          title={phoneTouched && phoneErr ? phoneErr : formValidationErr || undefined}
        >
          <i className="fa-solid fa-check" aria-hidden /> Xác nhận
        </button>
      </div>
    </section>
  )
}

CreateReceiptForm.propTypes = {
  form: PropTypes.shape({
    campaignId: PropTypes.string,
    pointId: PropTypes.string,
    donorName: PropTypes.string,
    donorPhone: PropTypes.string,
    receivedAt: PropTypes.string,
    note: PropTypes.string,
    items: PropTypes.arrayOf(PropTypes.object),
  }).isRequired,
  campaignOptions: PropTypes.arrayOf(PropTypes.object).isRequired,
  pointOptions: PropTypes.arrayOf(PropTypes.object).isRequired,
  needOptions: PropTypes.arrayOf(PropTypes.object),
  onChange: PropTypes.func.isRequired,
  onAddItem: PropTypes.func.isRequired,
  onRemoveItem: PropTypes.func.isRequired,
  onChangeItem: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
  onReset: PropTypes.func.isRequired,
  onSubmit: PropTypes.func.isRequired,
  submitting: PropTypes.bool,
}

CreateReceiptForm.defaultProps = {
  submitting: false,
  needOptions: [],
}

