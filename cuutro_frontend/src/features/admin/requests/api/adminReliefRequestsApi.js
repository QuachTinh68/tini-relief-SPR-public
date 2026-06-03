import { authFetchJson } from '../../../auth/api/authHttp'

function qs(params) {
  const search = new URLSearchParams()
  Object.entries(params).forEach(([k, v]) => {
    if (v === undefined || v === null || v === '') return
    search.set(k, String(v))
  })
  return search.toString()
}

function normalizeRow(raw) {
  return {
    id: String(raw?.id || ''),
    code: raw?.code || '',
    title: raw?.title || 'Yêu cầu cứu trợ',
    requesterName: raw?.requesterName || 'Người gửi',
    contactPhone: raw?.contactPhone || '',
    addressText: raw?.addressText || '',
    severity: String(raw?.severity || 'MEDIUM').toUpperCase(),
    status: String(raw?.status || 'SUBMITTED').toUpperCase(),
    createdAt: raw?.createdAt || null,
  }
}

function normalizeNeed(raw) {
  return {
    id: String(raw?.id || ''),
    kind: raw?.kind || '',
    name: raw?.name || '',
    unit: raw?.unit || '',
    qty: raw?.qty ?? null,
    amount: raw?.amount ?? null,
    note: raw?.note || '',
  }
}

function normalizeEvidence(raw) {
  return {
    id: String(raw?.id || ''),
    fileUrl: raw?.fileUrl || '',
    mimeType: raw?.mimeType || '',
    fileName: raw?.fileName || '',
    fileSize: raw?.fileSize != null ? Number(raw.fileSize) : null,
    uploadedBy: raw?.uploadedBy || '',
    uploadedAt: raw?.uploadedAt || null,
  }
}

function normalizeAudit(raw) {
  return {
    atTime: raw?.atTime || null,
    action: raw?.action || '',
    title: raw?.title || '',
    note: raw?.note || '',
  }
}

function normalizeDuplicateCandidate(raw) {
  return {
    id: String(raw?.id || ''),
    code: raw?.code || '',
    title: raw?.title || '',
    addressText: raw?.addressText || '',
    similarityScore: Number(raw?.similarityScore || 0),
  }
}

function normalizeVolunteerChecklist(raw) {
  if (!Array.isArray(raw)) return []
  return raw
    .map((item) => ({
      code: String(item?.code || ''),
      done: item?.done === true ? true : item?.done === false ? false : null,
    }))
    .filter((x) => x.code)
}

function normalizeVerification(raw) {
  if (!raw) return null
  return {
    tienTramId: raw?.tienTramId ? String(raw.tienTramId) : '',
    assignedUserId: raw?.assignedUserId ? String(raw.assignedUserId) : '',
    assignedUserDisplay: raw?.assignedUserDisplay || '',
    authorityContact: raw?.authorityContact || '',
    verifyStatus: raw?.verifyStatus || 'NOT_STARTED',
    verifyNote: raw?.verifyNote || '',
    dueAt: raw?.dueAt || '',
    priority: raw?.priority || 'MEDIUM',
    assignmentNote: raw?.assignmentNote || '',
    safetyNote: raw?.safetyNote || '',
    requiredEvidence: Array.isArray(raw?.requiredEvidence) ? raw.requiredEvidence : [],
    recommendation: raw?.recommendation || '',
    volunteerReportSubmittedAt: raw?.volunteerReportSubmittedAt || '',
    checklistDone: raw?.checklistDone != null ? Number(raw.checklistDone) : null,
    checklistTotal: raw?.checklistTotal != null ? Number(raw.checklistTotal) : null,
    volunteerChecklist: normalizeVolunteerChecklist(raw?.volunteerChecklist),
    volunteerFieldStatus: raw?.volunteerFieldStatus || '',
    volunteerPreliminaryConclusion: raw?.volunteerPreliminaryConclusion || '',
    volunteerDeclarationMatch: raw?.volunteerDeclarationMatch || '',
  }
}

function normalizeLinkedCampaign(raw) {
  if (!raw) return null
  return {
    id: String(raw?.id || ''),
    name: raw?.name || '',
    publicSlug: raw?.publicSlug || '',
  }
}

export async function fetchAdminReliefRequests({ status, severity, q, page, size }) {
  const query = qs({ status, severity, q, page, size })
  const data = await authFetchJson(`/api/admin/requests?${query}`, { method: 'GET' })
  const stats = data?.stats || {}
  return {
    stats: {
      totalCount: Number(stats.totalCount ?? 0),
      waitingCount: Number(stats.waitingCount ?? 0),
      needMoreCount: Number(stats.needMoreCount ?? 0),
      verifyingCount: Number(stats.verifyingCount ?? 0),
      verifiedCount: Number(stats.verifiedCount ?? 0),
    },
    items: Array.isArray(data?.items) ? data.items.map(normalizeRow) : [],
    total: Number(data?.total || 0),
    page: Number(data?.page || 0),
    size: Number(data?.size || size || 8),
  }
}

export function normalizeAdminReliefRequestDetail(data) {
  if (!data) return null
  return {
    id: String(data?.id || ''),
    code: data?.code || '',
    title: data?.title || '',
    description: data?.description || '',
    sourceChannel: data?.sourceChannel || 'MANUAL',
    requesterName: data?.requesterName || '',
    contactPhone: data?.contactPhone || '',
    contactEmail: data?.contactEmail || '',
    contactAddress: data?.contactAddress || '',
    contactNote: data?.contactNote || '',
    senderType: data?.senderType || 'individual',
    addressText: data?.addressText || '',
    affectedPeople: Number(data?.affectedPeople || 0),
    households: data?.households != null ? Number(data.households) : null,
    lat: data?.lat != null ? Number(data.lat) : null,
    lng: data?.lng != null ? Number(data.lng) : null,
    severity: String(data?.severity || 'MEDIUM').toUpperCase(),
    status: String(data?.status || 'SUBMITTED').toUpperCase(),
    supportStatus: String(data?.supportStatus || 'UNASSIGNED').toUpperCase(),
    supportStatusUpdatedAt: data?.supportStatusUpdatedAt || null,
    isSos: Boolean(data?.isSos),
    normalizedAddress: data?.normalizedAddress || '',
    locationHash: data?.locationHash || '',
    duplicateRisk: String(data?.duplicateRisk || 'LOW').toUpperCase(),
    duplicateOfId: data?.duplicateOfId ? String(data.duplicateOfId) : '',
    displayLevel: data?.displayLevel || '',
    incidentType: data?.incidentType || '',
    locationNote: data?.locationNote || '',
    deadline: data?.deadline || '',
    vulnerableGroups: Array.isArray(data?.vulnerableGroups) ? data.vulnerableGroups : [],
    createdAt: data?.createdAt || null,
    updatedAt: data?.updatedAt || null,
    needs: Array.isArray(data?.needs) ? data.needs.map(normalizeNeed) : [],
    evidence: Array.isArray(data?.evidence) ? data.evidence.map(normalizeEvidence) : [],
    auditLog: Array.isArray(data?.auditLog) ? data.auditLog.map(normalizeAudit) : [],
    duplicateCandidates: Array.isArray(data?.duplicateCandidates)
      ? data.duplicateCandidates.map(normalizeDuplicateCandidate)
      : [],
    verification: normalizeVerification(data?.verification),
    linkedCampaign: normalizeLinkedCampaign(data?.linkedCampaign),
  }
}

export async function fetchAdminReliefRequestDetail(requestId) {
  const data = await authFetchJson(`/api/admin/requests/${requestId}`, { method: 'GET' })
  return normalizeAdminReliefRequestDetail(data)
}

export async function createAdminReliefRequest(payload) {
  return authFetchJson('/api/admin/requests', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
}

export async function updateAdminReliefRequest(requestId, payload) {
  return authFetchJson(`/api/admin/requests/${requestId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
}

export async function updateAdminReliefRequestStatus(requestId, statusCode, reason = '') {
  return authFetchJson(`/api/admin/requests/${requestId}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ statusCode, reason }),
  })
}

export async function deleteAdminReliefRequest(requestId) {
  return authFetchJson(`/api/admin/requests/${requestId}`, {
    method: 'DELETE',
  })
}

export async function patchAdminReliefRequestVerification(requestId, payload) {
  return authFetchJson(`/api/admin/requests/${requestId}/verification`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
}

export async function fetchAdminVerificationCandidateVolunteers(requestId) {
  return authFetchJson(`/api/admin/requests/${requestId}/candidate-volunteers`, { method: 'GET' })
}

export async function assignAdminReliefRequestVolunteer(requestId, payload) {
  return authFetchJson(`/api/admin/requests/${requestId}/assign`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
}
