import { useEffect, useMemo, useState } from 'react'
import AppInput from '../../../common/AppInput'
import AppModal from '../../../common/AppModal'
import AppSelect from '../../../common/AppSelect'
import StagingPointAddressMapSection from './StagingPointAddressMapSection'
import { SKILL_LABELS, SKILL_OPTIONS } from '../../../../features/history/admin-users/utils/adminUsersUi'

function matchSkill(option, code) {
  if (!code || code === 'ALL') return true
  const codes = Array.isArray(option?.skillsCodes) ? option.skillsCodes : []
  if (codes.length > 0) return codes.includes(code)
  const note = String(option?.skillsNote || '').toLowerCase()
  const label = String(SKILL_LABELS[code] || '').toLowerCase()
  if (!note) return false
  return note.includes(code.toLowerCase()) || (label && note.includes(label))
}

function matchArea(option, area) {
  if (!area || area === 'ALL') return true
  const codes = Array.isArray(option?.areaCodes) ? option.areaCodes : []
  const target = area.toLowerCase()
  if (codes.length > 0) {
    return codes.some((c) => String(c).toLowerCase() === target)
  }
  const note = String(option?.areaNote || '').toLowerCase()
  return note.includes(target)
}

export default function StagingPointFormModal({
  open,
  form,
  onClose,
  onSubmit,
  onChange,
  campaignOptions = [],
  contactOptions = [],
  onPickCoordinates,
  onUseCurrentLocation,
  title = 'Thêm / chỉnh sửa điểm tập kết',
  submitText = 'Lưu điểm tập kết',
  fieldErrors = {},
  submitError = '',
  submitting = false,
  requireVolunteer = false,
  addressMapResetKey = 'default',
}) {
  const [skillFilter, setSkillFilter] = useState('ALL')
  const [areaFilter, setAreaFilter] = useState('ALL')

  useEffect(() => {
    if (!open) {
      setSkillFilter('ALL')
      setAreaFilter('ALL')
    }
  }, [open])

  const areaOptions = useMemo(() => {
    const set = new Set()
    contactOptions.forEach((opt) => {
      ;(opt?.areaCodes || []).forEach((c) => {
        const trimmed = String(c || '').trim()
        if (trimmed) set.add(trimmed)
      })
    })
    return [...set].sort((a, b) => a.localeCompare(b, 'vi'))
  }, [contactOptions])

  const filteredContactOptions = useMemo(() => {
    return contactOptions.filter((opt) => {
      if (form?.contactName && opt.value === form.contactName) return true
      return matchSkill(opt, skillFilter) && matchArea(opt, areaFilter)
    })
  }, [contactOptions, skillFilter, areaFilter, form?.contactName])

  const locationError = [fieldErrors.location, fieldErrors.lat, fieldErrors.lng].filter(Boolean).join(' ')
  const bannerMessage = submitError || fieldErrors.campaign || ''
  const volunteerLabel = requireVolunteer ? 'Volunteer (bắt buộc)' : 'Volunteer (tùy chọn)'
  return (
    <AppModal
      title={title}
      open={open}
      footer={(
        <>
          <button type="button" className="btn btn-light" onClick={onClose}>Hủy</button>
          <button type="button" className="btn btn-primary" onClick={onSubmit} disabled={submitting}>
            {submitting ? 'Đang lưu…' : submitText}
          </button>
        </>
      )}
    >
      <div className="sp-field-grid">
        {bannerMessage ? <div className="sp-form-alert sp-full" role="alert">{bannerMessage}</div> : null}
        <AppInput label="Tên điểm" value={form.name} error={fieldErrors.name} onChange={(e) => onChange('name', e.target.value)} />
        <AppSelect
          label="Chiến dịch (tùy chọn)"
          value={form.campaignId}
          options={[{ value: '', label: 'Chưa gắn chiến dịch' }, ...campaignOptions]}
          error={fieldErrors.campaign}
          onChange={(e) => onChange('campaignId', e.target.value)}
        />
        <StagingPointAddressMapSection
          key={addressMapResetKey}
          addressText={form.addressText}
          lat={form.lat}
          lng={form.lng}
          errorAddress={fieldErrors.addressText}
          errorLocation={locationError}
          onAddressChange={(v) => onChange('addressText', v)}
          onPickCoordinates={onPickCoordinates}
          onUseCurrentLocation={onUseCurrentLocation}
        />
        <div className="sp-volunteer-filters sp-full">
          <label className="cm-field">
            <span className="cm-field-label">Lọc kỹ năng</span>
            <select
              className="cm-input"
              value={skillFilter}
              onChange={(e) => setSkillFilter(e.target.value)}
            >
              <option value="ALL">Tất cả kỹ năng</option>
              {SKILL_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>
          <label className="cm-field">
            <span className="cm-field-label">Lọc khu vực</span>
            <select
              className="cm-input"
              value={areaFilter}
              onChange={(e) => setAreaFilter(e.target.value)}
              disabled={areaOptions.length === 0}
            >
              <option value="ALL">Tất cả khu vực</option>
              {areaOptions.map((area) => (
                <option key={area} value={area}>
                  {area}
                </option>
              ))}
            </select>
          </label>
        </div>
        <AppSelect
          label={volunteerLabel}
          value={form.contactName}
          options={[{ value: '', label: 'Không có volunteer' }, ...filteredContactOptions]}
          error={fieldErrors.contactName}
          onChange={(e) => onChange('contactName', e.target.value)}
        />
        <AppInput label="Số điện thoại" value={form.contactPhone} error={fieldErrors.contactPhone} onChange={(e) => onChange('contactPhone', e.target.value)} />
        {filteredContactOptions.length === 0 && (skillFilter !== 'ALL' || areaFilter !== 'ALL') ? (
          <p className="sp-sub sp-full" style={{ margin: '-4px 0 0' }}>
            Không có volunteer khớp bộ lọc hiện tại.
          </p>
        ) : null}
        {requireVolunteer ? (
          <p className="sp-sub sp-full" style={{ margin: '-6px 0 0' }}>
            Điểm đã có tiếp nhận theo chiến dịch — cần volunteer phụ trách và số điện thoại hợp lệ.
          </p>
        ) : null}
        <label className="cm-field sp-full">
          <span className="cm-field-label">Ghi chú sức chứa</span>
          <textarea className="cm-input" rows={3} value={form.note} onChange={(e) => onChange('note', e.target.value)} />
        </label>
      </div>
    </AppModal>
  )
}
