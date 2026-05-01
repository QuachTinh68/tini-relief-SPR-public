import {
  AREA_OPTIONS, DAY_OPTIONS, SKILL_LABELS, SKILL_OPTIONS, SLOT_OPTIONS,
} from '../../../../features/history/profile-history/utils/volunteerProfileForm'

function TextField({ id, label, value, onChange, error, type = 'text' }) {
  return (
    <div className={`field ${error ? 'error' : ''}`}>
      <label htmlFor={id}>{label}</label>
      <input id={id} type={type} value={value || ''} onChange={(e) => onChange(e.target.value)} />
      <div className="field-msg">{error || ''}</div>
    </div>
  )
}

function ChipGroup({ values, options, labels, onToggle }) {
  return <div className="vu-chip-list">{options.map((item) => <button key={item} type="button" className={`vu-chip ${values?.includes(item) ? 'is-selected' : ''}`} onClick={() => onToggle(item)}>{labels?.[item] || item}</button>)}</div>
}

export default function VolunteerProfileEditModal({ open, form, errors, dirty, saving, onClose, onField, onToggle, onSubmit }) {
  if (!open) return null
  const hasSkillOther = form.skillsCodes?.includes('OTHER')
  const hasAreaOther = form.areaCodes?.includes('Khác')
  return (
    <div className="modal-backdrop show" onClick={(e) => (e.target.className === 'modal-backdrop show' ? onClose() : null)} role="presentation">
      <div className="modal vu-modal">
        <div className="vu-modal-head"><h3>Cập nhật thông tin</h3><button className="vu-close" type="button" onClick={onClose}><i className="fa-solid fa-xmark" /></button></div>
        <div className="vu-modal-body">
          <section className="vu-section">
            <div className="vu-section-title"><i className="fa-solid fa-user" /> Thông tin cá nhân</div>
            <div className="vu-grid-2">
              <TextField id="fullName" label="Họ tên *" value={form.fullName} onChange={(v) => onField('fullName', v)} error={errors.fullName} />
              <TextField id="dob" label="Ngày sinh" type="date" value={form.dob} onChange={(v) => onField('dob', v)} error={errors.dob} />
              <TextField id="email" label="Email *" type="email" value={form.email} onChange={(v) => onField('email', v)} error={errors.email} />
              <TextField id="phone" label="Số điện thoại *" value={form.phone} onChange={(v) => onField('phone', v)} error={errors.phone} />
              <TextField id="emergencyName" label="Người liên hệ khẩn cấp" value={form.emergencyName} onChange={(v) => onField('emergencyName', v)} error={errors.emergencyName} />
              <TextField id="emergencyPhone" label="SĐT khẩn cấp" value={form.emergencyPhone} onChange={(v) => onField('emergencyPhone', v)} error={errors.emergencyPhone} />
            </div>
          </section>
          <section className="vu-section"><div className="vu-section-title"><i className="fa-solid fa-award" /> Năng lực & Kinh nghiệm</div>
            <div className="field"><label>Kỹ năng</label><ChipGroup values={form.skillsCodes} options={SKILL_OPTIONS} labels={SKILL_LABELS} onToggle={(v) => onToggle('skillsCodes', v)} /><div className="field-msg">{errors.skillsCodes || ''}</div></div>
            {hasSkillOther ? <TextField id="skillsOther" label="Kỹ năng khác" value={form.skillsOther} onChange={(v) => onField('skillsOther', v)} error={errors.skillsOther} /> : null}
            <div className="field"><label>Khu vực hoạt động</label><ChipGroup values={form.areaCodes} options={AREA_OPTIONS} onToggle={(v) => onToggle('areaCodes', v)} /><div className="field-msg">{errors.areaCodes || ''}</div></div>
            {hasAreaOther ? <TextField id="areaOther" label="Khu vực khác" value={form.areaOther} onChange={(v) => onField('areaOther', v)} error={errors.areaOther} /> : null}
            <div className="field"><label>Lịch rảnh</label><ChipGroup values={form.availableDays} options={DAY_OPTIONS} onToggle={(v) => onToggle('availableDays', v)} /></div>
            <div className="field"><label>Khung giờ</label><ChipGroup values={form.availableSlots} options={SLOT_OPTIONS} onToggle={(v) => onToggle('availableSlots', v)} /></div>
            <div className="field"><label>Địa chỉ hoạt động *</label><textarea value={form.addressText || ''} onChange={(e) => onField('addressText', e.target.value)} /><div className="field-msg">{errors.addressText || ''}</div></div>
          </section>
        </div>
        <div className="vu-modal-foot">
          <div className="vu-dirty">{dirty ? 'Bạn có thay đổi chưa lưu' : 'Chưa có thay đổi'}</div>
          <div className="vu-actions">
            <button className="btn secondary" type="button" onClick={onClose}>Hủy</button>
            <button className="btn" type="button" onClick={onSubmit} disabled={saving}><i className={`fa-solid ${saving ? 'fa-spinner fa-spin' : 'fa-floppy-disk'}`} /> Lưu cập nhật</button>
          </div>
        </div>
      </div>
    </div>
  )
}
