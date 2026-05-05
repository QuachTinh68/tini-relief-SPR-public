import {
  AREAS,
  AVAILABILITY_OPTIONS,
  SKILLS,
  TIME_SLOTS,
  WEEK_DAYS,
} from '../../../features/volunteer-registration/constants/volunteerFormConstants'

function Select({ name, label, required, value, options, onChange, error, errorText }) {
  return (
    <div className={`field ${error ? 'invalid' : ''}`} data-name={name}>
      <label>
        {label}
        {required ? <span className="required">*</span> : null}
      </label>
      <select name={name} value={value} onChange={(e) => onChange(name, e.target.value)}>
        {options.map(([v, t]) => (
          <option key={v} value={v}>{t}</option>
        ))}
      </select>
      <div className="field-error">{errorText || 'Vui lòng chọn thông tin.'}</div>
    </div>
  )
}

export default function VolunteerSkillsFields({ data, onChange, onToggle, invalidNames, fieldErrors = {} }) {
  const err = (name) => invalidNames?.has?.(name)
  return (
    <>
      <div className={`field full ${err('skills') ? 'invalid' : ''}`} data-name="skills">
        <span className="chip-group-title">
          Kỹ năng có thể tham gia <span className="required">*</span>
        </span>
        <div className="chip-list">
          {Object.entries(SKILLS).map(([k, v]) => (
            <label key={k} className="chip">
              <input
                type="checkbox"
                checked={data.skills.includes(k)}
                onChange={(e) => onToggle('skills', k, e.target.checked)}
              />
              <span className="chip-text">{v}</span>
            </label>
          ))}
        </div>
        {data.skills.includes('OTHER') && (
          <div className={`field ${err('skills_other') ? 'invalid' : ''}`} data-name="skills_other" style={{ marginTop: 10 }}>
            <input
              name="skills_other"
              type="text"
              value={data.skills_other}
              placeholder="Nhập kỹ năng khác..."
              onChange={(e) => onChange('skills_other', e.target.value)}
            />
            <div className="field-error">{fieldErrors.skills_other || 'Vui lòng nhập kỹ năng khác.'}</div>
          </div>
        )}
        <div className="field-error">{fieldErrors.skills || 'Chọn ít nhất một kỹ năng.'}</div>
      </div>
      <div style={{ height: 14 }} />
      <div className="form-grid">
        <div className={`field full ${err('area') ? 'invalid' : ''}`} data-name="area">
          <span className="chip-group-title">
            Khu vực có thể hoạt động <span className="required">*</span>
          </span>
          <div className="chip-list">
            {AREAS.map((a) => (
              <label key={a} className="chip">
                <input
                  type="checkbox"
                  checked={data.area.includes(a)}
                  onChange={(e) => onToggle('area', a, e.target.checked)}
                />
                <span className="chip-text">{a}</span>
              </label>
            ))}
          </div>
          {data.area.includes('Khác') && (
            <div className={`field ${err('area_other') ? 'invalid' : ''}`} data-name="area_other" style={{ marginTop: 10 }}>
              <input
                name="area_other"
                type="text"
                value={data.area_other}
                placeholder="Nhập khu vực khác..."
                onChange={(e) => onChange('area_other', e.target.value)}
              />
              <div className="field-error">{fieldErrors.area_other || 'Vui lòng nhập khu vực khác.'}</div>
            </div>
          )}
          <div className="field-error">{fieldErrors.area || 'Chọn ít nhất một khu vực.'}</div>
        </div>
        <Select
          name="available_status"
          label="Trạng thái sẵn sàng ban đầu"
          required
          value={data.available_status}
          options={AVAILABILITY_OPTIONS}
          onChange={onChange}
          error={err('available_status')}
          errorText={fieldErrors.available_status}
        />
        <div className={`field full ${err('available_days') ? 'invalid' : ''}`} data-name="available_days">
          <label>
            Lịch trình rảnh rỗi theo ngày trong tuần <span className="required">*</span>
          </label>
          <div className="chip-list">
            {WEEK_DAYS.map((day) => (
              <label key={day} className="chip">
                <input
                  type="checkbox"
                  checked={data.available_days.includes(day)}
                  onChange={(e) => onToggle('available_days', day, e.target.checked)}
                />
                <span className="chip-text">{day}</span>
              </label>
            ))}
          </div>
          <div className="field-error">{fieldErrors.available_days || 'Chọn ít nhất một ngày.'}</div>
        </div>
        <div className={`field full ${err('available_slots') ? 'invalid' : ''}`} data-name="available_slots">
          <label>
            Bạn có thể rảnh vào những thời điểm nào? <span className="required">*</span>
          </label>
          <div className="chip-list">
            {TIME_SLOTS.map((slot) => (
              <label key={slot} className="chip">
                <input
                  type="checkbox"
                  checked={data.available_slots.includes(slot)}
                  onChange={(e) => onToggle('available_slots', slot, e.target.checked)}
                />
                <span className="chip-text">{slot}</span>
              </label>
            ))}
          </div>
          <small>Vui lòng chia sẻ thời gian bạn có thể tham gia tình nguyện.</small>
          <div className="field-error">{fieldErrors.available_slots || 'Chọn ít nhất một buổi.'}</div>
        </div>
        <div className="field full">
          <label>Ghi chú kỹ năng</label>
          <textarea
            name="skills_note"
            value={data.skills_note}
            placeholder="Ví dụ: biết kiểm đếm hàng..."
            onChange={(e) => onChange('skills_note', e.target.value)}
          />
        </div>
        <div className="field full">
          <label>Ghi chú địa bàn</label>
          <textarea
            name="area_note"
            value={data.area_note}
            placeholder="Ví dụ: quen đường khu vực..."
            onChange={(e) => onChange('area_note', e.target.value)}
          />
        </div>
        <div className="field full">
          <label>Kinh nghiệm / lưu ý sức khỏe</label>
          <textarea
            name="experience_note"
            value={data.experience_note}
            placeholder="Ví dụ: từng tham gia đội thanh niên tình nguyện..."
            onChange={(e) => onChange('experience_note', e.target.value)}
          />
        </div>
      </div>
    </>
  )
}
