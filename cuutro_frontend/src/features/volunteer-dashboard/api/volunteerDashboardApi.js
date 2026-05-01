import { authFetchJson } from '../../auth/api/authHttp'

export function fetchVolunteerDashboard() {
  return authFetchJson('/api/volunteer/dashboard')
}

export function fetchVolunteerTasks(filters = {}) {
  const params = new URLSearchParams()
  if (filters.status) params.set('status', filters.status)
  if (filters.type) params.set('type', filters.type)
  const qs = params.toString()
  return authFetchJson(`/api/volunteer/tasks${qs ? `?${qs}` : ''}`)
}

export function acceptVolunteerTask(taskId) {
  return authFetchJson(`/api/volunteer/tasks/${taskId}/accept`, { method: 'POST' })
}

export function startVolunteerTask(taskId) {
  return authFetchJson(`/api/volunteer/tasks/${taskId}/start`, { method: 'POST' })
}

export function submitVolunteerTask(taskId) {
  return authFetchJson(`/api/volunteer/tasks/${taskId}/submit`, { method: 'POST' })
}

export function reportVolunteerTaskIssue(taskId) {
  return authFetchJson(`/api/volunteer/tasks/${taskId}/report-issue`, { method: 'POST' })
}

export function fetchVolunteerNotifications() {
  return authFetchJson('/api/volunteer/notifications')
}

export function readVolunteerNotification(id) {
  return authFetchJson(`/api/volunteer/notifications/${id}/read`, { method: 'POST' })
}

