/**
 * Map current account profile/session into relief request step-1 contact fields.
 */
export function mapAccountToReliefContact(profile, sessionUser) {
  const user = sessionUser || {}
  const p = profile || {}

  return {
    contactName: String(p.fullName ?? user.fullName ?? user.name ?? '').trim(),
    contactPhone: String(p.phone ?? user.phone ?? '').trim(),
    contactAddress: String(
      p.address ?? user.address ?? user.addressText ?? user.address_text ?? '',
    ).trim(),
    contactEmail: String(p.email ?? user.email ?? '').trim(),
  }
}

/**
 * Merge account contact into draft; profile values take priority when present.
 */
export function mergeAccountContactIntoDraft(draft, contact, { normalizePhone, isValidPhone } = {}) {
  const next = { ...draft }

  if (contact.contactName) next.contactName = contact.contactName
  if (contact.contactAddress) next.contactAddress = contact.contactAddress
  if (contact.contactEmail) next.contactEmail = contact.contactEmail

  if (contact.contactPhone) {
    const normalized = normalizePhone ? normalizePhone(contact.contactPhone) : contact.contactPhone
    next.contactPhone = normalized
    if (isValidPhone?.(normalized)) {
      next.otpVerified = true
    }
  }

  return next
}
