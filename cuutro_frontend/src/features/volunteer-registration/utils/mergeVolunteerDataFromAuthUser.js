/**
 * Điền các ô còn trống từ user trong session đăng nhập (AuthUserResponse).
 * Không ghi đè nếu người dùng đã nhập trong nháp localStorage.
 *
 * @param {Record<string, unknown>} prev
 * @param {{ fullName?: string, email?: string, phone?: string } | null | undefined} user
 */
export function mergeVolunteerDataFromAuthUser(prev, user) {
  if (!user) return prev
  const trim = (v) => (typeof v === 'string' ? v.trim() : '')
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

  return changed ? next : prev
}
