import AppInput from '../../../common/AppInput'
import AppModal from '../../../common/AppModal'
import AppSelect from '../../../common/AppSelect'
import StagingPointAddressMapSection from './StagingPointAddressMapSection'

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
        <AppSelect
          label={volunteerLabel}
          value={form.contactName}
          options={[{ value: '', label: 'Không có volunteer' }, ...contactOptions]}
          error={fieldErrors.contactName}
          onChange={(e) => onChange('contactName', e.target.value)}
        />
        <AppInput label="Số điện thoại" value={form.contactPhone} error={fieldErrors.contactPhone} onChange={(e) => onChange('contactPhone', e.target.value)} />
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
