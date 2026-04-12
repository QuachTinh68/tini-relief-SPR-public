const API_BASE_URL = 'http://localhost:8080'
const AUTH_STORAGE_KEY = 'cuutro_auth'
const DETAIL_STORAGE_KEY = 'tini_relief_request_detail'

const STATUS_META = {
  DRAFT: { label: 'Nháp', className: 'draft' },
  SUBMITTED: { label: 'Đã gửi', className: 'submitted' },
  RECEIVED: { label: 'Đã tiếp nhận', className: 'submitted' },
  VERIFYING: { label: 'Đang xác minh', className: 'verifying' },
  CAN_BO_SUNG: { label: 'Cần bổ sung', className: 'need-more' },
  ACCEPTED: { label: 'Đã hợp lệ', className: 'accepted' },
  DONE: { label: 'Đã xử lý', className: 'accepted' },
  CONVERTED: { label: 'Đã chuyển chiến dịch', className: 'converted' },
  REJECTED: { label: 'Từ chối', className: 'rejected' },
  CLOSED: { label: 'Đã đóng', className: 'closed' },
}

const URGENCY_META = {
  CRITICAL: { label: 'Đặc biệt khẩn', className: 'critical' },
  HIGH: { label: 'Cao', className: 'high' },
  MEDIUM: { label: 'Vừa', className: 'medium' },
  LOW: { label: 'Thấp', className: 'low' },
}

const DEMO_REQUESTS = [
  {
    id: 'demo-007',
    code: 'YC-2026-007',
    title: 'Nhu cầu sữa và đồ dùng trẻ em',
    status: 'DRAFT',
    severity: 'MEDIUM',
    description: 'Đang hoàn thiện thông tin trước khi gửi chính thức.',
    contactName: 'Ngô Mai Lan',
    contactPhone: '0898 442 113',
    contactEmail: 'mailan.demo@tinirelief.vn',
    senderType: 'individual',
    displayLevel: 'public',
    incidentType: 'Thiên tai',
    addressText: 'Đông Hà, Quảng Trị',
    area: 'Quảng Trị',
    affectedPeople: 35,
    lat: '16.8163',
    lng: '107.1003',
    createdAt: '2026-03-30T07:30:00Z',
    updatedAt: '2026-03-30T07:30:00Z',
    otpVerified: true,
    needs: [{ kind: 'ITEM', name: 'Sữa bột', qty: 90, unit: 'hộp', note: '' }],
    evidence: { imageNames: [], docNames: [], note: '' },
    adminRequest: '',
    campaignId: null,
  },
]

const dom = {
  backBtn: document.getElementById('backBtn'),
  copyCodeBtn: document.getElementById('copyCodeBtn'),
  createRequestBtn: document.getElementById('createRequestBtn'),
  detailCode: document.getElementById('detailCode'),
  detailTitle: document.getElementById('detailTitle'),
  detailUrgency: document.getElementById('detailUrgency'),
  detailStatus: document.getElementById('detailStatus'),
  detailContact: document.getElementById('detailContact'),
  detailPhone: document.getElementById('detailPhone'),
  detailArea: document.getElementById('detailArea'),
  detailAffected: document.getElementById('detailAffected'),
  detailDescription: document.getElementById('detailDescription'),
  detailNeeds: document.getElementById('detailNeeds'),
  adminRequestBlock: document.getElementById('adminRequestBlock'),
  detailAdminRequest: document.getElementById('detailAdminRequest'),
  detailActions: document.getElementById('detailActions'),
  rSenderType: document.getElementById('rSenderType'),
  rEmail: document.getElementById('rEmail'),
  rDisplay: document.getElementById('rDisplay'),
  rCode: document.getElementById('rCode'),
  rStatus: document.getElementById('rStatus'),
  rIncident: document.getElementById('rIncident'),
  rSeverity: document.getElementById('rSeverity'),
  rLatLng: document.getElementById('rLatLng'),
  rUpdatedAt: document.getElementById('rUpdatedAt'),
  rImgs: document.getElementById('rImgs'),
  rDocs: document.getElementById('rDocs'),
  rProofNote: document.getElementById('rProofNote'),
  detailMapFrame: document.getElementById('detailMapFrame'),
  mapFrameWrap: document.getElementById('mapFrameWrap'),
  mapEmptyNotice: document.getElementById('mapEmptyNotice'),
}

function formatDateTime(raw) {
  if (!raw) return '—'
  const d = new Date(raw)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleString('vi-VN')
}

function statusMeta(status) {
  return STATUS_META[String(status || '').toUpperCase()] || { label: status || 'Không xác định', className: '' }
}

function urgencyMeta(severity) {
  return URGENCY_META[String(severity || '').toUpperCase()] || { label: severity || 'Chưa rõ', className: '' }
}

function textById(el, value) {
  if (!el) return
  el.textContent = value === undefined || value === null || value === '' ? '—' : value
}

function parseSession() {
  try {
    return JSON.parse(localStorage.getItem(AUTH_STORAGE_KEY) || 'null')
  } catch {
    return null
  }
}

function readDetailFromSession() {
  try {
    return JSON.parse(sessionStorage.getItem(DETAIL_STORAGE_KEY) || 'null')
  } catch {
    return null
  }
}

async function fetchRequestById(requestId) {
  const session = parseSession()
  const token = session?.refreshToken
  if (!token || !requestId) return null
  try {
    const response = await fetch(`${API_BASE_URL}/api/relief-requests/my`, {
      headers: { Authorization: `Bearer ${token}` },
    })
    if (!response.ok) return null
    const list = await response.json()
    const rows = Array.isArray(list) ? list : (Array.isArray(list.data) ? list.data : [])
    return rows.find((item) => item.id === requestId || item.code === requestId) || null
  } catch {
    return null
  }
}

function resolveDisplayLevel(value) {
  const map = { public: 'Công khai yêu cầu', limited: 'Giới hạn thông tin nhạy cảm', private: 'Riêng tư' }
  return map[String(value || '').toLowerCase()] || '—'
}

function resolveSenderType(value) {
  return String(value || '').toLowerCase() === 'organization' ? 'Tổ chức' : 'Cá nhân'
}

function getMockCoords(item) {
  const areaText = String(item?.area || item?.addressText || '').toLowerCase()
  if (areaText.includes('quảng trị')) return { lat: 16.8163, lng: 107.1003 }
  if (areaText.includes('quảng nam')) return { lat: 15.5736, lng: 108.4740 }
  if (areaText.includes('phú yên')) return { lat: 13.0882, lng: 109.0929 }
  if (areaText.includes('huế')) return { lat: 16.4637, lng: 107.5909 }
  return { lat: 16.4637, lng: 107.5909 }
}

function renderMap(lat, lng) {
  const latNum = Number(lat)
  const lngNum = Number(lng)
  const valid = Number.isFinite(latNum) && Number.isFinite(lngNum)
  if (!valid) {
    dom.mapFrameWrap.classList.add('hidden')
    dom.mapEmptyNotice.classList.remove('hidden')
    dom.detailMapFrame.removeAttribute('src')
    return
  }
  const delta = 0.01
  const bbox = `${lngNum - delta}%2C${latNum - delta}%2C${lngNum + delta}%2C${latNum + delta}`
  const marker = `${latNum}%2C${lngNum}`
  dom.detailMapFrame.src = `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${marker}`
  dom.mapFrameWrap.classList.remove('hidden')
  dom.mapEmptyNotice.classList.add('hidden')
}

function renderDetail(item) {
  if (!item) {
    textById(dom.detailTitle, 'Không tìm thấy dữ liệu yêu cầu')
    textById(dom.detailDescription, 'Vui lòng quay lại trang lịch sử và chọn lại yêu cầu cần xem.')
    dom.detailNeeds.innerHTML = ''
    dom.detailActions.innerHTML = ''
    return
  }

  const code = item.code || `YC-${String(item.id || '').slice(0, 8).toUpperCase()}`
  const status = statusMeta(item.status)
  const urgency = urgencyMeta(item.severity)
  const evidence = item.evidence || {}
  const imageNames = Array.isArray(evidence.imageNames) ? evidence.imageNames : []
  const docNames = Array.isArray(evidence.docNames) ? evidence.docNames : []
  const needs = Array.isArray(item.needs) ? item.needs : []
  const hasCoords = Number.isFinite(Number(item.lat)) && Number.isFinite(Number(item.lng))
  const coords = hasCoords ? { lat: Number(item.lat), lng: Number(item.lng) } : getMockCoords(item)

  textById(dom.detailCode, code)
  textById(dom.rCode, code)
  textById(dom.detailTitle, item.title || 'Chi tiết yêu cầu cứu trợ')
  dom.detailUrgency.className = `badge urgency ${urgency.className}`
  dom.detailUrgency.textContent = urgency.label
  dom.detailStatus.className = `badge status ${status.className}`
  dom.detailStatus.textContent = status.label
  textById(dom.rStatus, status.label)

  textById(dom.detailContact, item.contactName)
  textById(dom.detailPhone, item.contactPhone)
  textById(dom.detailArea, item.addressText || item.area)
  textById(dom.detailAffected, item.affectedPeople || 0)
  textById(dom.detailDescription, item.description || 'Chưa có mô tả chi tiết.')
  textById(dom.rSenderType, resolveSenderType(item.senderType))
  textById(dom.rEmail, item.contactEmail)
  textById(dom.rDisplay, resolveDisplayLevel(item.displayLevel))
  textById(dom.rIncident, item.incidentType)
  textById(dom.rSeverity, urgency.label)
  textById(dom.rLatLng, `${coords.lat}, ${coords.lng}`)
  textById(dom.rUpdatedAt, formatDateTime(item.updatedAt))
  textById(dom.rImgs, imageNames.length ? imageNames.join(', ') : 'Không có')
  textById(dom.rDocs, docNames.length ? docNames.join(', ') : 'Không có')
  textById(dom.rProofNote, evidence.note || '—')

  dom.detailNeeds.innerHTML = needs.length
    ? needs.map((need) => {
      const qty = need.kind === 'CASH'
        ? `${Number(need.amount || 0).toLocaleString('vi-VN')} VNĐ`
        : `${need.qty || need.amount || 0} ${need.unit || ''}`
      return `<div class="review-line"><span>${need.kind || 'N/A'} · ${need.name || need.ten_tu_do || 'Hạng mục'}</span><strong>${qty}</strong></div>`
    }).join('')
    : '<div class="notice">Chưa có hạng mục nhu cầu.</div>'

  if (item.adminRequest) {
    dom.adminRequestBlock.classList.remove('hidden')
    textById(dom.detailAdminRequest, item.adminRequest)
  } else {
    dom.adminRequestBlock.classList.add('hidden')
  }

  renderMap(coords.lat, coords.lng)

  const actions = []
  if (item.status === 'CAN_BO_SUNG') {
    actions.push('<button class="btn btn-light" type="button" id="supplementBtn"><i class="fa-solid fa-pen"></i>Bổ sung thông tin</button>')
  }
  if (item.campaignId) {
    actions.push('<button class="btn btn-light" type="button" id="linkedCampaignBtn"><i class="fa-solid fa-link"></i>Xem chiến dịch liên kết</button>')
  }
  dom.detailActions.innerHTML = actions.join('')

  const supplementBtn = document.getElementById('supplementBtn')
  if (supplementBtn) {
    supplementBtn.onclick = () => {
      window.location.href = `/relief-request/create?step=2&requestId=${encodeURIComponent(item.id)}`
    }
  }
  const linkedCampaignBtn = document.getElementById('linkedCampaignBtn')
  if (linkedCampaignBtn) {
    linkedCampaignBtn.onclick = () => {
      window.location.href = `/campaigns/${encodeURIComponent(item.campaignId)}`
    }
  }
}

async function getDetailData() {
  const queryId = new URLSearchParams(window.location.search).get('id')
  const sessionItem = readDetailFromSession()
  if (sessionItem && (!queryId || sessionItem.id === queryId || sessionItem.code === queryId)) {
    return sessionItem
  }
  const apiItem = await fetchRequestById(queryId)
  if (apiItem) return apiItem
  if (queryId) {
    return DEMO_REQUESTS.find((item) => item.id === queryId || item.code === queryId) || sessionItem
  }
  return sessionItem || DEMO_REQUESTS[0]
}

dom.backBtn.onclick = () => { window.location.href = 'request-history.html' }
dom.createRequestBtn.onclick = () => { window.location.href = '/relief-request/create?step=1' }
dom.copyCodeBtn.onclick = async () => {
  try {
    await navigator.clipboard.writeText((dom.rCode?.textContent || '').trim())
    alert('Đã sao chép mã yêu cầu.')
  } catch {
    alert('Không thể sao chép mã yêu cầu.')
  }
}

;(async () => {
  const item = await getDetailData()
  renderDetail(item)
})()

