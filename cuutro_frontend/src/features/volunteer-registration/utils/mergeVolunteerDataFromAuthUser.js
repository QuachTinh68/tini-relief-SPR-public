/**
 * Điền các ô còn trống từ user trong session đăng nhập (AuthUserResponse).
 * Không ghi đè nếu người dùng đã nhập trong nháp localStorage.
 *
 * @param {Record<string, unknown>} prev
 * @param {{ fullName?: string, email?: string, phone?: string, dob?: string, dateOfBirth?: string, birthDate?: string } | null | undefined} user
 */
export function mergeVolunteerDataFromAuthUser(prev, user) {
  if (!user) return prev
  const trim = (v) => (typeof v === 'string' ? v.trim() : '')
  const toDateInput = (v) => {
    const raw = trim(v)
    if (!raw) return ''
    if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw
    const d = new Date(raw)
    if (!Number.isFinite(d.getTime())) return ''
    const yyyy = String(d.getFullYear()).padStart(4, '0')
    const mm = String(d.getMonth() + 1).padStart(2, '0')
    const dd = String(d.getDate()).padStart(2, '0')
    return `${yyyy}-${mm}-${dd}`
  }
  let changed = false
  const next = { ...prev }

  if (!trim(next.full_name) && user.fullName) {
    next.full_name = user.fullName
    changed = true
  }
  if (!trim(next.email) && user.email) {
    next.email = user.email
    changed = true
  }
  if (!trim(next.phone) && user.phone) {
    next.phone = user.phone
    changed = true
  }
  if (!trim(next.dob)) {
    const candidate = user.dob ?? user.dateOfBirth ?? user.birthDate
    const normalized = toDateInput(candidate)
    if (normalized) {
      next.dob = normalized
      changed = true
    }
  }

  return changed ? next : prev
}
