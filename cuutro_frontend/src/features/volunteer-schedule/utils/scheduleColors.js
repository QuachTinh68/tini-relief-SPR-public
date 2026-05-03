/** Matches HTML demo COL map for chips / dots */
export const SCHEDULE_COLORS = {
  VERIFY: '#F9A825',
  CAMPAIGN: '#2563eb',
  /** Chiến dịch với vai trò điều phối / trưởng nhóm / liên lạc */
  CAMPAIGN_MANAGE: '#0369a1',
  RECEIPT: '#20B970',
  DUTY: '#14b8a6',
  REPORT: '#7c3aed',
  REMINDER: '#FF7B38',
  DELIVERY: '#0ea5e9',
}

/** Normalize API casing so VERIFY/Campaign/etc. always resolve (Jackson may vary). */
export function scheduleColor(uiType) {
  const key = String(uiType ?? '').toUpperCase()
  return SCHEDULE_COLORS[key] || '#64748b'
}
