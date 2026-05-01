const EMAIL_RE = /^\S+@\S+\.\S+$/
const PHONE_RE = /^[0-9+\s.-]{9,15}$/

export const SKILL_OPTIONS = ['FIELD_VERIFY', 'WAREHOUSE', 'DRIVER', 'FIRST_AID', 'REPORTING', 'COORDINATION', 'OTHER']
export const SKILL_LABELS = {
  FIELD_VERIFY: 'Xác minh hiện trường',
  WAREHOUSE: 'Tiếp nhận/kiểm đếm',
  DRIVER: 'Lái xe/vận chuyển',
  FIRST_AID: 'Sơ cứu cơ bản',
  REPORTING: 'Lập báo cáo',
  COORDINATION: 'Điều phối đội',
  OTHER: 'Khác',
}
export const AREA_OPTIONS = ['Huế', 'Đà Nẵng', 'Quảng Trị', 'Quảng Nam', 'Quảng Ngãi', 'Quảng Bình', 'Phú Yên', 'Khác']
export const DAY_OPTIONS = ['Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy', 'Chủ nhật']
export const SLOT_OPTIONS = ['Buổi sáng', 'Buổi chiều', 'Buổi tối', 'Cả ngày']

export function createProfileForm(profile) {
  const v = profile?.volunteer || {}
  return {
    fullName: profile?.fullName || '',
    email: profile?.email || '',
    phone: profile?.phone || '',
    dob: profile?.dob || '',
    addressText: v.addressText || '',
    emergencyName: v.emergencyName || '',
    emergencyPhone: v.emergencyPhone || '',
    skillsCodes: v.skillsCodes || [],
    skillsOther: v.skillsOther || '',
    areaCodes: v.areaCodes || [],
    areaOther: v.areaOther || '',
    availableDays: v.availableDays || [],
    availableSlots: v.availableSlots || [],
    skillsNote: v.skillsNote || '',
    areaNote: v.areaNote || '',
    experienceNote: v.experienceNote || '',
  }
}

export function validateProfileForm(form) {
  const errors = {}
  if (!form.fullName?.trim()) errors.fullName = 'Họ tên là bắt buộc.'
  if (!form.email?.trim()) errors.email = 'Email là bắt buộc.'
  else if (!EMAIL_RE.test(form.email.trim())) errors.email = 'Email không đúng định dạng.'
  if (!form.phone?.trim()) errors.phone = 'Số điện thoại là bắt buộc.'
  else if (!PHONE_RE.test(form.phone.trim())) errors.phone = 'Số điện thoại không hợp lệ.'
  if (!form.addressText?.trim()) errors.addressText = 'Địa chỉ hoạt động là bắt buộc.'
  if (!form.skillsCodes?.length) errors.skillsCodes = 'Chọn ít nhất một kỹ năng.'
  if (!form.areaCodes?.length) errors.areaCodes = 'Chọn ít nhất một khu vực.'
  if (form.skillsCodes?.includes('OTHER') && !form.skillsOther?.trim()) errors.skillsOther = 'Vui lòng nhập kỹ năng khác.'
  if (form.areaCodes?.includes('Khác') && !form.areaOther?.trim()) errors.areaOther = 'Vui lòng nhập khu vực khác.'
  if (form.emergencyPhone && !PHONE_RE.test(form.emergencyPhone.trim())) errors.emergencyPhone = 'SĐT khẩn cấp không hợp lệ.'
  return errors
}
