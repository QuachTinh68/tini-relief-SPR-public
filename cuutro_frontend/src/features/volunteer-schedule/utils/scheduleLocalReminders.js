const STORE = 'tini_volunteer_schedule_local_reminders_v1'

function loadRaw() {
  try {
    const j = JSON.parse(localStorage.getItem(STORE) || '[]')
    return Array.isArray(j) ? j : []
  } catch {
    return []
  }
}

function saveRaw(rows) {
  localStorage.setItem(STORE, JSON.stringify(rows))
}

export function loadLocalReminderEvents() {
  return loadRaw().map((r) => ({
    id: r.id,
    taskType: 'LOCAL_REMINDER',
    uiType: r.uiType === 'DUTY' ? 'DUTY' : 'REMINDER',
    refType: 'PERSONAL_REMINDER',
    refId: r.id,
    yeuCauId: null,
    campaignId: null,
    title: r.title,
    campaignName: r.uiType === 'DUTY' ? 'Ca trực tự ghi chú' : 'Nhắc hẹn cá nhân',
    location: r.location || 'Tự tạo',
    startAt: r.startAt,
    endAt: r.endAt,
    status: 'ASSIGNED',
    priority: 'LOW',
    contact: 'Tự nhắc',
    adminNote: r.note || '',
    requiredEvidence: [],
    sourceHint: 'local reminder',
    lat: null,
    lng: null,
  }))
}

export function persistLocalReminder(payload) {
  const rows = loadRaw()
  rows.push(payload)
  saveRaw(rows)
}
