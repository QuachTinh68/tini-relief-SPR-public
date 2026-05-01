function derivePreferredShift(slots) {
  const s = slots || []
  if (s.length === 0) return 'ANY'
  if (s.includes('Cả ngày')) return 'ANY'
  if (s.includes('Buổi sáng')) return 'MORNING'
  if (s.includes('Buổi chiều')) return 'AFTERNOON'
  return 'EVENING'
}

/** @param {Record<string, unknown>} data Form state.data */
export function buildVolunteerRegistrationPayload(data) {
  return {
    fullName: data.full_name,
    email: data.email || null,
    phone: data.phone || null,
    password: typeof data.password === 'string' && data.password.trim() ? data.password : '',
    dob: data.dob,
    addressText: data.address_text,
    cccdNumber: data.cccd_number,
    driverLicenseClass: data.has_driver_license,
    driverLicenseNo: data.driver_license_no || null,
    emergencyName: data.emergency_name,
    emergencyPhone: data.emergency_phone,
    skills: data.skills || [],
    skillsOther: data.skills_other || null,
    skillsNote: data.skills_note || null,
    area: data.area || [],
    areaOther: data.area_other || null,
    areaNote: data.area_note || null,
    availableStatus: data.available_status,
    availableDays: data.available_days || [],
    availableSlots: data.available_slots || [],
    preferredShift: derivePreferredShift(data.available_slots),
    experienceNote: data.experience_note || null,
    consentTruth: !!data.consent_truth,
    consentSafety: !!data.consent_safety,
    consentPrivacy: !!data.consent_privacy,
    consentContact: !!data.consent_contact,
  }
}
