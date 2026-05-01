import VolunteerUploadCard from './VolunteerUploadCard'

const CONSENTS = [
  {
    key: 'consent_truth',
    title: 'Tôi cam kết thông tin khai báo là đúng sự thật',
    desc: 'Admin có thể yêu cầu bổ sung minh chứng hoặc từ chối hồ sơ nếu thông tin không chính xác.',
  },
  {
    key: 'consent_safety',
    title: 'Tôi đồng ý tuân thủ phân công và quy định an toàn',
    desc: 'Không tự đi vào vùng nguy hiểm, không nhận nhiệm vụ vượt quá khả năng.',
  },
  {
    key: 'consent_privacy',
    title: 'Tôi hiểu dữ liệu cá nhân được dùng cho xác minh và phân công',
    desc: 'CCCD, liên hệ khẩn cấp và khu vực hoạt động chỉ phục vụ nghiệp vụ cứu trợ.',
  },
  {
    key: 'consent_contact',
    title: 'Tôi đồng ý nhận liên hệ từ Admin/điều phối viên',
    desc: 'Có thể nhận cuộc gọi, email hoặc thông báo khi cần xác minh/phân công.',
  },
]

export default function VolunteerEmergencyFields({
  data,
  onChange,
  onConsent,
  onCertFiles,
  onRemoveCerts,
  invalidNames,
  fieldErrors = {},
}) {
  const err = (name) => invalidNames?.has?.(name)
  return (
    <>
      <div className="form-grid">
        <div className={`field ${err('emergency_name') ? 'invalid' : ''}`} data-name="emergency_name">
          <label>Người thân <span className="required">*</span></label>
          <input
            value={data.emergency_name}
            onChange={(e) => onChange('emergency_name', e.target.value)}
            placeholder="Họ tên người thân"
          />
          <div className="field-error">{fieldErrors.emergency_name || 'Trường này chưa hợp lệ.'}</div>
        </div>
        <div className={`field ${err('emergency_phone') ? 'invalid' : ''}`} data-name="emergency_phone">
          <label>Số điện thoại người thân <span className="required">*</span></label>
          <input
            type="tel"
            value={data.emergency_phone}
            onChange={(e) => onChange('emergency_phone', e.target.value)}
            placeholder="09xxxxxxxx"
          />
          <div className="field-error">{fieldErrors.emergency_phone || 'Trường này chưa hợp lệ.'}</div>
        </div>
        <div className="field full">
          <label>Kinh nghiệm / lưu ý sức khỏe</label>
          <textarea
            value={data.experience_note}
            onChange={(e) => onChange('experience_note', e.target.value)}
            placeholder="Ví dụ: từng tham gia đội thanh niên tình nguyện..."
          />
        </div>
        <div className="field full">
          <label>Chứng chỉ/chứng nhận liên quan (có thể chọn nhiều tệp)</label>
          <VolunteerUploadCard
            label="Tải lên chứng chỉ/chứng nhận"
            accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.webp,image/*"
            multiple
            displayName={data.fileNames.certificate}
            onChange={(e) => onCertFiles(e.target.files)}
            onRemove={onRemoveCerts}
          />
        </div>
      </div>
      <div style={{ height: 14 }} />
      <div className={`consent-list ${err('consent') ? 'invalid' : ''}`}>
        {CONSENTS.map((c) => (
          <label key={c.key} className="consent">
            <input
              type="checkbox"
              checked={!!data[c.key]}
              onChange={(e) => onConsent(c.key, e.target.checked)}
            />
            <span>
              <strong>{c.title}</strong>
              <span>{c.desc}</span>
            </span>
          </label>
        ))}
      </div>
      {err('consent') ? (
        <div className="field-error" style={{ display: 'block', marginTop: 8 }}>
          {fieldErrors.consent || 'Cần đồng ý đầy đủ cam kết.'}
        </div>
      ) : null}
    </>
  )
}
