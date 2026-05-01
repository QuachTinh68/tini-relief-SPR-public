export function ageFromDob(dob) {
  if (!dob) return 0
  const d = new Date(dob)
  const now = new Date()
  let a = now.getFullYear() - d.getFullYear()
  const m = now.getMonth() - d.getMonth()
  if (m < 0 || (m === 0 && now.getDate() < d.getDate())) a -= 1
  return a
}

export function validateStep(step, data) {
  const errors = []
  const d = data

  if (step === 0) {
    if (!d.full_name) errors.push(['full_name', 'Nhập họ tên.'])
    if (!d.dob || ageFromDob(d.dob) < 18) errors.push(['dob', 'Tình nguyện viên cần đủ 18 tuổi.'])
    if (!d.email?.trim() && !d.phone?.trim()) errors.push(['email', 'Cần email hoặc số điện thoại.'])
    if (d.email?.trim() && !/^\S+@\S+\.\S+$/.test(d.email.trim())) errors.push(['email', 'Email không hợp lệ.'])
    if (d.phone?.trim() && !/^[0-9+\s.-]{9,15}$/.test(d.phone.trim())) errors.push(['phone', 'Số điện thoại không hợp lệ.'])
    if (!/^\d{12}$/.test(String(d.cccd_number || ''))) errors.push(['cccd_number', 'CCCD cần đúng 12 chữ số.'])
    if (!d.address_text) errors.push(['address_text', 'Nhập địa chỉ.'])
    if (d.has_driver_license !== 'NO' && !String(d.driver_license_no || '').trim()) {
      errors.push(['driver_license_no', 'Nhập số GPLX nếu có giấy phép.'])
    }
  }

  if (step === 1) {
    if (!d.skills?.length) errors.push(['skills', 'Chọn kỹ năng.'])
    if (d.skills?.includes('OTHER') && !String(d.skills_other || '').trim()) {
      errors.push(['skills_other', 'Vui lòng nhập kỹ năng khác.'])
    }
    if (!d.area?.length) errors.push(['area', 'Chọn khu vực hoạt động.'])
    if (d.area?.includes('Khác') && !String(d.area_other || '').trim()) {
      errors.push(['area_other', 'Vui lòng nhập khu vực khác.'])
    }
    if (!d.available_days?.length) errors.push(['available_days', 'Chọn ít nhất một ngày bạn có thể hỗ trợ.'])
    if (!d.available_slots?.length) errors.push(['available_slots', 'Chọn ít nhất một buổi bạn có thể hỗ trợ.'])
  }

  if (step === 2) {
    if (!d.emergency_name) errors.push(['emergency_name', 'Nhập người liên hệ khẩn cấp.'])
    if (!/^[0-9+\s.-]{9,15}$/.test(String(d.emergency_phone || ''))) {
      errors.push(['emergency_phone', 'SĐT khẩn cấp không hợp lệ.'])
    }
    if (!d.consent_truth || !d.consent_safety || !d.consent_privacy || !d.consent_contact) {
      errors.push(['consent', 'Cần đồng ý đầy đủ cam kết.'])
    }
  }

  if (step === 3) {
    for (let i = 0; i < 3; i += 1) {
      const e = validateStep(i, data)
      if (e.length) {
        errors.push(['review', `Hồ sơ còn thiếu ở bước ${i + 1}`])
        break
      }
    }
  }

  return errors
}

export function toFieldErrorMap(errors) {
  return (errors || []).reduce((acc, [name, message]) => {
    if (!name || acc[name]) return acc
    acc[name] = message
    return acc
  }, {})
}
