/**
 * Client-side validation cho form điểm tập kết.
 * @param {{ requireVolunteer?: boolean }} [options] — khi true: điểm đã có tiếp nhận theo chiến dịch, bắt buộc volunteer.
 */
export function validateStagingPointForm(form, campaignOptions, options = {}) {
  const requireVolunteer = options.requireVolunteer === true
  const errors = {}
  if (!String(form?.name || '').trim()) {
    errors.name = 'Vui lòng nhập tên điểm tập kết.'
  }
  if (!String(form?.addressText || '').trim()) {
    errors.addressText = 'Vui lòng nhập địa chỉ.'
  }
  const phone = String(form?.contactPhone || '').trim()
  const name = String(form?.contactName || '').trim()
  if (requireVolunteer) {
    if (!name) {
      errors.contactName = 'Điểm đã có tiếp nhận theo chiến dịch — vui lòng chọn volunteer phụ trách.'
    }
    if (!phone) {
      errors.contactPhone = 'Điểm đã có tiếp nhận theo chiến dịch — vui lòng nhập số điện thoại volunteer.'
    } else if (!/^(03|05|07|08|09)\d{8}$/.test(phone)) {
      errors.contactPhone = 'Số điện thoại không đúng định dạng (10 số, đầu 03/05/07/08/09).'
    }
  } else if (phone && !/^(03|05|07|08|09)\d{8}$/.test(phone)) {
    errors.contactPhone = 'Số điện thoại không đúng định dạng (10 số, đầu 03/05/07/08/09).'
  }
  const lat = Number(form?.lat)
  const lng = Number(form?.lng)
  if (form?.lat === '' || form?.lng === '' || !Number.isFinite(lat) || !Number.isFinite(lng)) {
    errors.location = 'Vui lòng ghim vị trí trên bản đồ hoặc nhập đủ latitude và longitude.'
  } else {
    if (lat < -90 || lat > 90) errors.lat = 'Latitude phải từ -90 đến 90.'
    if (lng < -180 || lng > 180) errors.lng = 'Longitude phải từ -180 đến 180.'
  }
  if (requireVolunteer && !String(form?.campaignId || '').trim()) {
    errors.campaign = 'Điểm đã có tiếp nhận theo chiến dịch — vui lòng gắn chiến dịch.'
  }
  return errors
}
