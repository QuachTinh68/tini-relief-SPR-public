import PropTypes from 'prop-types'
import { useEffect, useState } from 'react'

function localInput(d) {
  const x = d instanceof Date ? d : new Date(d)
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}T${String(x.getHours()).padStart(2, '0')}:${String(x.getMinutes()).padStart(2, '0')}`
}

export default function VolunteerScheduleReminderModal({ open, onClose, onSave, onToast }) {
  const [title, setTitle] = useState('')
  const [note, setNote] = useState('')
  const [remType, setRemType] = useState('REMINDER')
  const [start, setStart] = useState('')
  const [end, setEnd] = useState('')

  useEffect(() => {
    if (!open) return
    const s = new Date()
    s.setMinutes(0, 0, 0)
    s.setHours(s.getHours() + 1)
    const e = new Date(s)
    e.setHours(e.getHours() + 1)
    setStart(localInput(s))
    setEnd(localInput(e))
    setTitle('')
    setNote('')
    setRemType('REMINDER')
  }, [open])

  const submit = () => {
    const ti = title.trim()
    if (!ti) {
      onToast('Thiếu tiêu đề', 'Vui lòng nhập tiêu đề nhắc hẹn.')
      return
    }
    if (!start || !end || start >= end) {
      onToast('Thời gian chưa hợp lệ', 'Thời gian kết thúc phải sau thời gian bắt đầu.')
      return
    }
    onSave({
      id: `LOCAL_REM_${Date.now()}`,
      uiType: remType,
      title: ti,
      location: 'Tự tạo',
      startAt: new Date(start).toISOString(),
      endAt: new Date(end).toISOString(),
      note: note.trim() || 'Nhắc hẹn cá nhân do Volunteer tạo.',
    })
  }

  if (!open) return null

  return (
    <div className="vsc-modalbg show" onClick={onClose} role="presentation">
      <div className="vsc-modal" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <h3>Thêm nhắc hẹn cá nhân</h3>
        <p className="vsc-muted">Nhắc hẹn cá nhân không thay thế deadline do Admin giao.</p>
        <div className="vsc-grid2">
          <div className="vsc-field">
            <label>Tiêu đề</label>
            <input className="vsc-input" placeholder="Ví dụ: Chuẩn bị ảnh bàn giao" value={title} onChange={(e) => setTitle(e.target.value)} />
          </div>
          <div className="vsc-field">
            <label>Loại</label>
            <select className="vsc-input" value={remType} onChange={(e) => setRemType(e.target.value)}>
              <option value="REMINDER">Nhắc hẹn cá nhân</option>
              <option value="DUTY">Ca trực tự ghi chú</option>
            </select>
          </div>
          <div className="vsc-field">
            <label>Bắt đầu</label>
            <input className="vsc-input" type="datetime-local" value={start} onChange={(e) => setStart(e.target.value)} />
          </div>
          <div className="vsc-field">
            <label>Kết thúc</label>
            <input className="vsc-input" type="datetime-local" value={end} onChange={(e) => setEnd(e.target.value)} />
          </div>
          <div className="vsc-field" style={{ gridColumn: '1 / -1' }}>
            <label>Ghi chú</label>
            <textarea value={note} onChange={(e) => setNote(e.target.value)} />
          </div>
        </div>
        <div className="vsc-foot">
          <button type="button" className="vsc-btn vsc-btn-light" onClick={onClose}>
            Hủy
          </button>
          <button type="button" className="vsc-btn vsc-btn-primary" onClick={submit}>
            Lưu nhắc hẹn
          </button>
        </div>
      </div>
    </div>
  )
}

VolunteerScheduleReminderModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onSave: PropTypes.func.isRequired,
  onToast: PropTypes.func.isRequired,
}
