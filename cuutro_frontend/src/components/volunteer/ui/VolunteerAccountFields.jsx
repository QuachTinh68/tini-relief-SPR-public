import { GPLX_OPTIONS } from '../../../features/volunteer-registration/constants/volunteerFormConstants'
import VolunteerUploadCard from './VolunteerUploadCard'

function Field({
  name,
  label,
  required,
  type = 'text',
  placeholder,
  value,
  onChange,
  onBlur,
  error,
  errorText,
}) {
  return (
    <div className={`field ${error ? 'invalid' : ''}`} data-name={name}>
      <label>
        {label}
        {required ? <span className="required">*</span> : null}
      </label>
      <input
        name={name}
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(name, e.target.value)}
        onBlur={() => onBlur?.(name)}
      />
      <div className="field-error">{errorText || 'Trường này chưa hợp lệ.'}</div>
    </div>
  )
}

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

export default function VolunteerAccountFields({
  data,
  onChange,
  onBlurField,
  onFiles,
  onRemoveFile,
  invalidNames,
  fieldErrors = {},
}) {
  const err = (n) => invalidNames?.has?.(n)

  return (
    <>
      <div className="form-grid">
        <Field
          name="full_name"
          label="Họ và tên"
          required
          value={data.full_name}
          onChange={onChange}
          onBlur={onBlurField}
          placeholder="Nhập họ và tên của bạn..."
          error={err('full_name')}
          errorText={fieldErrors.full_name}
        />
        <Field
          name="dob"
          label="Ngày sinh"
          required
          type="date"
          value={data.dob}
          onChange={onChange}
          onBlur={onBlurField}
          placeholder="Chọn ngày sinh"
          error={err('dob')}
          errorText={fieldErrors.dob}
        />
        <Field
          name="email"
          label="Email"
          type="email"
          value={data.email}
          onChange={onChange}
          onBlur={onBlurField}
          placeholder="Ví dụ: tenban@example.com"
          error={err('email')}
          errorText={fieldErrors.email}
        />
        <Field
          name="phone"
          label="Số điện thoại"
          type="tel"
          value={data.phone}
          onChange={onChange}
          onBlur={onBlurField}
          placeholder="Ví dụ: 090 123 4567"
          error={err('phone')}
          errorText={fieldErrors.phone}
        />
        <Field
          name="cccd_number"
          label="Số CCCD"
          required
          value={data.cccd_number}
          onChange={onChange}
          onBlur={onBlurField}
          placeholder="Nhập 12 chữ số CCCD"
          error={err('cccd_number')}
          errorText={fieldErrors.cccd_number}
        />
        <Field
          name="address_text"
          label="Địa chỉ thường trú / nơi ở hiện tại"
          required
          value={data.address_text}
          onChange={onChange}
          onBlur={onBlurField}
          placeholder="Ví dụ: Phường A, Quận B, TP C"
          error={err('address_text')}
          errorText={fieldErrors.address_text}
        />
        <Select
          name="has_driver_license"
          label="Có giấy phép lái xe?"
          required
          value={data.has_driver_license}
          options={GPLX_OPTIONS}
          onChange={onChange}
          error={err('has_driver_license')}
          errorText={fieldErrors.has_driver_license}
        />
        <Field
          name="driver_license_no"
          label="Số GPLX nếu có"
          value={data.driver_license_no}
          onChange={onChange}
          onBlur={onBlurField}
          placeholder="Ví dụ: B2-4601234511"
          error={err('driver_license_no')}
          errorText={fieldErrors.driver_license_no}
        />
      </div>
      <div style={{ height: 14 }} />
      <div className="upload-grid">
        <VolunteerUploadCard
          label="Ảnh CCCD mặt trước"
          accept="image/*,.pdf"
          file={data.files.cccd_front}
          displayName={data.fileNames.cccd_front}
          onChange={(e) => onFiles('cccd_front', e.target.files)}
          onRemove={(ev) => onRemoveFile('cccd_front', ev)}
        />
        <VolunteerUploadCard
          label="Ảnh CCCD mặt sau"
          accept="image/*,.pdf"
          file={data.files.cccd_back}
          displayName={data.fileNames.cccd_back}
          onChange={(e) => onFiles('cccd_back', e.target.files)}
          onRemove={(ev) => onRemoveFile('cccd_back', ev)}
        />
        <VolunteerUploadCard
          label="Ảnh GPLX"
          accept="image/*,.pdf"
          file={data.files.driver_license}
          displayName={data.fileNames.driver_license}
          onChange={(e) => onFiles('driver_license', e.target.files)}
          onRemove={(ev) => onRemoveFile('driver_license', ev)}
        />
      </div>
    </>
  )
}
