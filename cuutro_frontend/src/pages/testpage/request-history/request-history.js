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
    id: 'demo-001',
    code: 'YC-2026-001',
    title: 'Hỗ trợ nước sạch cho khu vực ngập sâu',
    status: 'SUBMITTED',
    severity: 'HIGH',
    description: 'Khu dân cư bị cô lập do ngập, thiếu nước sạch và thực phẩm cơ bản.',
    contactName: 'Nguyễn Văn Hòa',
    contactPhone: '0905 111 222',
    addressText: 'Phường Phú Hậu, TP Huế',
    area: 'Huế',
    affectedPeople: 120,
    createdAt: '2026-03-28T08:15:00Z',
    updatedAt: '2026-03-28T10:30:00Z',
    needs: [{ kind: 'CASH', name: 'Ngân sách mua nước sạch', amount: 50000000, unit: 'VNĐ', note: 'Ưu tiên 48h đầu' }],
    evidence: { imageNames: ['hue-ngap-1.jpg'], docNames: ['xac-nhan-phuong.pdf'], note: 'Có xác nhận địa phương' },
    adminRequest: '',
    campaignId: null,
  },
  {
    id: 'demo-002',
    code: 'YC-2026-002',
    title: 'Khẩn cấp lương thực cho vùng sạt lở',
    status: 'CAN_BO_SUNG',
    severity: 'CRITICAL',
    description: 'Nhiều hộ dân bị cô lập, cần bổ sung danh sách hộ nhận hỗ trợ.',
    contactName: 'Trần Minh Đức',
    contactPhone: '0912 334 455',
    addressText: 'Huyện Hướng Hóa, Quảng Trị',
    area: 'Quảng Trị',
    affectedPeople: 86,
    createdAt: '2026-03-27T07:10:00Z',
    updatedAt: '2026-03-28T06:20:00Z',
    needs: [{ kind: 'ITEM', name: 'Gạo', qty: 3000, unit: 'kg', note: 'Đủ cho 1 tuần' }],
    evidence: { imageNames: ['sat-lo-01.jpg', 'sat-lo-02.jpg'], docNames: [], note: '' },
    adminRequest: 'Vui lòng bổ sung danh sách hộ dân và điểm tập kết cụ thể.',
    campaignId: null,
  },
  {
    id: 'demo-003',
    code: 'YC-2026-003',
    title: 'Hỗ trợ y tế lưu động cho điểm sơ tán',
    status: 'VERIFYING',
    severity: 'MEDIUM',
    description: 'Cần đội y tế lưu động và thuốc cơ bản cho người già/trẻ em.',
    contactName: 'Lê Thu Hà',
    contactPhone: '0981 223 344',
    addressText: 'Thị xã Điện Bàn, Quảng Nam',
    area: 'Quảng Nam',
    affectedPeople: 54,
    createdAt: '2026-03-26T04:00:00Z',
    updatedAt: '2026-03-27T12:40:00Z',
    needs: [{ kind: 'SERVICE', name: 'Khám bệnh lưu động', qty: 3, unit: 'ca', note: 'Mỗi ca 4 giờ' }],
    evidence: { imageNames: [], docNames: ['ds-benh-nhan.xlsx'], note: '' },
    adminRequest: '',
    campaignId: null,
  },
  {
    id: 'demo-004',
    code: 'YC-2026-004',
    title: 'Nhu cầu chăn ấm và áo mưa cho người dân',
    status: 'ACCEPTED',
    severity: 'LOW',
    description: 'Thời tiết mưa lạnh kéo dài, cần đồ giữ ấm cho hộ khó khăn.',
    contactName: 'Phạm Quốc Việt',
    contactPhone: '0977 556 668',
    addressText: 'Tuy An, Phú Yên',
    area: 'Phú Yên',
    affectedPeople: 200,
    createdAt: '2026-03-24T10:00:00Z',
    updatedAt: '2026-03-26T11:00:00Z',
    needs: [{ kind: 'ITEM', name: 'Chăn ấm', qty: 250, unit: 'cái', note: '' }],
    evidence: { imageNames: ['chan-am.jpg'], docNames: ['bien-ban-thon.pdf'], note: '' },
    adminRequest: '',
    campaignId: '60000000-0000-0000-0000-000000000004',
    campaignName: 'Tiếp tế Minh Long 02/2026',
  },
  {
    id: 'demo-005',
    code: 'YC-2026-005',
    title: 'Bổ sung máy bơm chống ngập cục bộ',
    status: 'DONE',
    severity: 'HIGH',
    description: 'Điểm ngập kéo dài, cần thiết bị bơm nước tại chỗ.',
    contactName: 'Đặng Anh Tuấn',
    contactPhone: '0933 778 991',
    addressText: 'Phường Kim Long, TP Huế',
    area: 'Huế',
    affectedPeople: 42,
    createdAt: '2026-03-20T02:20:00Z',
    updatedAt: '2026-03-25T08:30:00Z',
    needs: [{ kind: 'ASSET', name: 'Máy bơm nước', qty: 2, unit: 'máy', note: 'Mượn 14 ngày' }],
    evidence: { imageNames: [], docNames: ['de-nghi-muon-thiet-bi.docx'], note: '' },
    adminRequest: '',
    campaignId: '60000000-0000-0000-0000-000000000003',
  },
  {
    id: 'demo-006',
    code: 'YC-2026-006',
    title: 'Hỗ trợ thuyền cứu hộ cho tuyến chia cắt',
    status: 'CONVERTED',
    severity: 'CRITICAL',
    description: 'Một số thôn bị chia cắt, cần thuyền để trung chuyển người và hàng.',
    contactName: 'Võ Thanh Bình',
    contactPhone: '0949 111 777',
    addressText: 'Nam Trà My, Quảng Nam',
    area: 'Quảng Nam',
    affectedPeople: 67,
    createdAt: '2026-03-18T05:20:00Z',
    updatedAt: '2026-03-22T09:10:00Z',
    needs: [{ kind: 'ASSET', name: 'Thuyền composite', qty: 1, unit: 'chiếc', note: 'Đã chuyển thành chiến dịch' }],
    evidence: { imageNames: ['thuyen-01.jpg'], docNames: [], note: '' },
    adminRequest: '',
    campaignId: '60000000-0000-0000-0000-000000000002',
  },
  {
    id: 'demo-007',
    code: 'YC-2026-007',
    title: 'Nhu cầu sữa và đồ dùng trẻ em',
    status: 'DRAFT',
    severity: 'MEDIUM',
    description: 'Đang hoàn thiện thông tin trước khi gửi chính thức.',
    contactName: 'Ngô Mai Lan',
    contactPhone: '0898 442 113',
    addressText: 'Đông Hà, Quảng Trị',
    area: 'Quảng Trị',
    affectedPeople: 35,
    createdAt: '2026-03-30T07:30:00Z',
    updatedAt: '2026-03-30T07:30:00Z',
    needs: [{ kind: 'ITEM', name: 'Sữa bột', qty: 90, unit: 'hộp', note: '' }],
    evidence: { imageNames: [], docNames: [], note: '' },
    adminRequest: '',
    campaignId: null,
  },
  {
    id: 'demo-008',
    code: 'YC-2026-008',
    title: 'Hỗ trợ bộ sơ cứu cho điểm trường tạm',
    status: 'REJECTED',
    severity: 'LOW',
    description: 'Yêu cầu bị từ chối do trùng nội dung với yêu cầu đã có.',
    contactName: 'Bùi Văn Khoa',
    contactPhone: '0965 234 567',
    addressText: 'Phú Vang, Huế',
    area: 'Huế',
    affectedPeople: 28,
    createdAt: '2026-03-15T01:00:00Z',
    updatedAt: '2026-03-16T09:00:00Z',
    needs: [{ kind: 'ITEM', name: 'Bộ sơ cứu', qty: 20, unit: 'bộ', note: '' }],
    evidence: { imageNames: [], docNames: ['de-nghi-truong.doc'], note: '' },
    adminRequest: '',
    campaignId: null,
  },
  {
    id: 'demo-009',
    code: 'YC-2026-009',
    title: 'Nhu cầu nước uống đóng chai khẩn',
    status: 'RECEIVED',
    severity: 'HIGH',
    description: 'Nguồn nước máy gián đoạn tạm thời, cần nước uống đóng chai.',
    contactName: 'Đỗ Mỹ Linh',
    contactPhone: '0901 988 123',
    addressText: 'Tam Kỳ, Quảng Nam',
    area: 'Quảng Nam',
    affectedPeople: 73,
    createdAt: '2026-03-21T03:10:00Z',
    updatedAt: '2026-03-22T06:55:00Z',
    needs: [{ kind: 'ITEM', name: 'Nước đóng chai', qty: 1500, unit: 'chai', note: '' }],
    evidence: { imageNames: ['nuoc-chai.jpg'], docNames: [], note: '' },
    adminRequest: '',
    campaignId: null,
  },
  {
    id: 'demo-010',
    code: 'YC-2026-010',
    title: 'Yêu cầu hỗ trợ xe tải vận chuyển vật tư',
    status: 'CLOSED',
    severity: 'MEDIUM',
    description: 'Yêu cầu đã hoàn tất xử lý và đóng hồ sơ.',
    contactName: 'Hoàng Thành Nam',
    contactPhone: '0938 009 007',
    addressText: 'Tây Hòa, Phú Yên',
    area: 'Phú Yên',
    affectedPeople: 19,
    createdAt: '2026-03-10T08:20:00Z',
    updatedAt: '2026-03-14T02:10:00Z',
    needs: [{ kind: 'SERVICE', name: 'Vận chuyển vật tư', qty: 4, unit: 'chuyến', note: '' }],
    evidence: { imageNames: [], docNames: ['ban-giao-ket-thuc.pdf'], note: '' },
    adminRequest: '',
    campaignId: null,
  },
]

const state = {
  items: [],
  filtered: [],
  tab: 'ALL',
  urgency: '',
  area: '',
  query: '',
  page: 1,
  pageSize: 5,
  loading: false,
  error: '',
}

const dom = {
  statTotal: document.getElementById('statTotal'),
  statProcessing: document.getElementById('statProcessing'),
  statNeedMore: document.getElementById('statNeedMore'),
  statAccepted: document.getElementById('statAccepted'),
  statusDropdown: document.getElementById('statusDropdown'),
  filterUrgency: document.getElementById('filterUrgency'),
  filterArea: document.getElementById('filterArea'),
  searchBox: document.getElementById('searchBox'),
  tableWrap: document.getElementById('tableWrap'),
  tableBody: document.getElementById('tableBody'),
  emptyState: document.getElementById('emptyState'),
  loadingState: document.getElementById('loadingState'),
  errorState: document.getElementById('errorState'),
  errorMessage: document.getElementById('errorMessage'),
  refreshBtn: document.getElementById('refreshBtn'),
  createRequestBtn: document.getElementById('createRequestBtn'),
  prevPageBtn: document.getElementById('prevPageBtn'),
  nextPageBtn: document.getElementById('nextPageBtn'),
  paginationLabel: document.getElementById('paginationLabel'),
}

function normalizeText(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

function parseSession() {
  try {
    return JSON.parse(localStorage.getItem(AUTH_STORAGE_KEY) || 'null')
  } catch {
    return null
  }
}

function formatDateTime(raw) {
  if (!raw) return '—'
  const d = new Date(raw)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleString('vi-VN')
}

function statusMeta(status) {
  return STATUS_META[status] || { label: status || 'Không xác định', className: '' }
}

function urgencyMeta(severity) {
  return URGENCY_META[severity] || { label: severity || 'Chưa rõ', className: '' }
}

function extractArea(addressText) {
  const text = String(addressText || '')
  if (!text) return '—'
  const parts = text.split(',').map((p) => p.trim()).filter(Boolean)
  return parts[parts.length - 1] || text
}

function normalizeRequest(raw) {
  const id = raw.id || raw.requestId || crypto.randomUUID()
  const status = String(raw.status || 'DRAFT').toUpperCase()
  const severity = String(raw.severity || 'MEDIUM').toUpperCase()
  const evidence = raw.evidence || {}
  const imageNames = Array.isArray(evidence.imageNames) ? evidence.imageNames : []
  const docNames = Array.isArray(evidence.docNames) ? evidence.docNames : []
  const needs = Array.isArray(raw.needs) ? raw.needs : []
  const area = extractArea(raw.addressText || raw.address_text)
  const code = raw.code || raw.requestCode || `YC-${String(id).slice(0, 8).toUpperCase()}`
  const createdAt = raw.createdAt || raw.created_at || null
  const updatedAt = raw.updatedAt || raw.updated_at || createdAt
  return {
    id,
    code,
    title: raw.title || 'Yêu cầu cứu trợ',
    status,
    severity,
    description: raw.description || '',
    contactName: raw.contactName || raw.contact_name || '—',
    contactPhone: raw.contactPhone || raw.contact_phone || '—',
    addressText: raw.addressText || raw.address_text || '—',
    area,
    affectedPeople: raw.affectedPeople || raw.affected_people || 0,
    createdAt,
    updatedAt,
    needs,
    evidence: {
      imageNames,
      docNames,
      note: evidence.note || '',
    },
    adminRequest: raw.adminRequest || raw.admin_request || '',
    campaignId: raw.campaignId || raw.campaign_id || raw.linkedCampaignId || null,
    campaignName: raw.campaignName || raw.campaign_name || '',
  }
}

function toStatusGroup(status, tab) {
  if (tab === 'ALL') return true
  if (tab === 'DRAFT') return status === 'DRAFT'
  if (tab === 'IN_PROGRESS') return ['SUBMITTED', 'RECEIVED', 'VERIFYING'].includes(status)
  if (tab === 'CAN_BO_SUNG') return status === 'CAN_BO_SUNG'
  if (tab === 'DONE') return ['DONE', 'ACCEPTED', 'CONVERTED', 'CLOSED'].includes(status)
  return true
}

function showStates(name) {
  dom.emptyState.classList.add('hidden')
  dom.loadingState.classList.add('hidden')
  dom.errorState.classList.add('hidden')
  if (name === 'empty') dom.emptyState.classList.remove('hidden')
  if (name === 'loading') dom.loadingState.classList.remove('hidden')
  if (name === 'error') dom.errorState.classList.remove('hidden')
}

function renderSummary() {
  const total = state.items.length
  const processing = state.items.filter((x) => ['SUBMITTED', 'RECEIVED', 'VERIFYING'].includes(x.status)).length
  const needMore = state.items.filter((x) => x.status === 'CAN_BO_SUNG').length
  const accepted = state.items.filter((x) => ['DONE', 'ACCEPTED', 'CONVERTED', 'CLOSED'].includes(x.status)).length
  dom.statTotal.textContent = String(total)
  dom.statProcessing.textContent = String(processing)
  dom.statNeedMore.textContent = String(needMore)
  dom.statAccepted.textContent = String(accepted)
}

function getFiltered() {
  return state.items
    .filter((item) => toStatusGroup(item.status, state.tab))
    .filter((item) => !state.urgency || item.severity === state.urgency)
    .filter((item) => !state.area || normalizeText(item.area).includes(normalizeText(state.area)))
    .filter((item) => {
      if (!state.query) return true
      const haystack = normalizeText(`${item.code} ${item.title} ${item.addressText} ${item.area}`)
      return haystack.includes(normalizeText(state.query))
    })
    .sort((a, b) => new Date(b.updatedAt || 0).getTime() - new Date(a.updatedAt || 0).getTime())
}

function getPagedData() {
  const totalPages = Math.max(1, Math.ceil(state.filtered.length / state.pageSize))
  if (state.page > totalPages) state.page = totalPages
  const start = (state.page - 1) * state.pageSize
  const end = start + state.pageSize
  return {
    rows: state.filtered.slice(start, end),
    totalPages,
  }
}

function renderPagination(totalPages) {
  dom.paginationLabel.textContent = `Trang ${state.page} / ${totalPages}`
  dom.prevPageBtn.disabled = state.page <= 1
  dom.nextPageBtn.disabled = state.page >= totalPages
}

function renderTable(rows) {
  dom.tableBody.innerHTML = rows.map((item) => {
    const sMeta = statusMeta(item.status)
    const uMeta = urgencyMeta(item.severity)
    return `
      <tr>
        <td><strong>${item.code}</strong></td>
        <td><span class="td-ellipsis" title="${item.title}">${item.title}</span></td>
        <td>${item.area}</td>
        <td><span class="badge urgency ${uMeta.className}">${uMeta.label}</span></td>
        <td><span class="badge status ${sMeta.className}">${sMeta.label}</span></td>
        <td>${formatDateTime(item.updatedAt)}</td>
        <td>
          <button class="tab js-open-detail" type="button" data-id="${item.id}">Chi tiết</button>
        </td>
      </tr>
    `
  }).join('')
}

function render() {
  if (state.loading) {
    showStates('loading')
    dom.tableBody.innerHTML = ''
    return
  }
  if (state.error) {
    showStates('error')
    dom.errorMessage.textContent = state.error
    dom.tableBody.innerHTML = ''
    return
  }

  state.filtered = getFiltered()
  const { rows, totalPages } = getPagedData()
  renderPagination(totalPages)
  if (!state.filtered.length) {
    showStates('empty')
    dom.tableBody.innerHTML = ''
    return
  }

  showStates('')
  renderTable(rows)
  dom.tableBody.querySelectorAll('.js-open-detail').forEach((btn) => {
    btn.addEventListener('click', (event) => {
      event.stopPropagation()
      const itemId = btn.dataset.id
      const item = state.items.find((x) => x.id === itemId)
      if (!item) return
      sessionStorage.setItem(DETAIL_STORAGE_KEY, JSON.stringify(item))
      window.location.href = `request-detail.html?id=${encodeURIComponent(item.id)}`
    })
  })
}

async function loadData() {
  state.loading = true
  state.error = ''
  renderSummary()
  render()
  try {
    const session = parseSession()
    const token = session?.refreshToken
    if (!token) throw new Error('Bạn chưa đăng nhập. Vui lòng đăng nhập để xem lịch sử yêu cầu.')
    const response = await fetch(`${API_BASE_URL}/api/relief-requests/my`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
    if (!response.ok) {
      const text = await response.text()
      throw new Error(text || 'Máy chủ trả về lỗi khi tải lịch sử yêu cầu.')
    }
    const json = await response.json()
    const list = Array.isArray(json) ? json : (Array.isArray(json.data) ? json.data : [])
    state.items = list.map(normalizeRequest)
    if (!state.items.length) {
      state.items = DEMO_REQUESTS.map(normalizeRequest)
    }
  } catch (error) {
    state.error = ''
    state.items = DEMO_REQUESTS.map(normalizeRequest)
  } finally {
    state.loading = false
    renderSummary()
    render()
  }
}

function bindEvents() {
  dom.statusDropdown.addEventListener('change', () => {
    state.tab = dom.statusDropdown.value || 'ALL'
    state.page = 1
    render()
  })

  dom.filterUrgency.addEventListener('change', () => {
    state.urgency = dom.filterUrgency.value
    state.page = 1
    render()
  })
  dom.filterArea.addEventListener('change', () => {
    state.area = dom.filterArea.value
    state.page = 1
    render()
  })
  let searchTimer = null
  dom.searchBox.addEventListener('input', () => {
    window.clearTimeout(searchTimer)
    searchTimer = window.setTimeout(() => {
      state.query = dom.searchBox.value
      state.page = 1
      render()
    }, 180)
  })

  dom.prevPageBtn.addEventListener('click', () => {
    if (state.page <= 1) return
    state.page -= 1
    render()
  })
  dom.nextPageBtn.addEventListener('click', () => {
    const totalPages = Math.max(1, Math.ceil(state.filtered.length / state.pageSize))
    if (state.page >= totalPages) return
    state.page += 1
    render()
  })

  dom.createRequestBtn.addEventListener('click', () => {
    window.location.href = '/relief-request/create?step=1'
  })
  dom.refreshBtn.addEventListener('click', () => {
    loadData()
  })
}

bindEvents()
loadData()
