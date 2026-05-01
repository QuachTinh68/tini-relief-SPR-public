import { useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  createAdminUser,
  fetchAdminUserDetail,
  fetchAdminUsers,
  updateAdminUser,
  updateAdminUserStatus,
  verifyAdminVolunteer,
} from '../api/adminUsersApi'

const DEFAULT_PAGE_SIZE = 8
const PAGE_SIZE_OPTIONS = [8, 16, 24, 50]
const PASS_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789@#$%'
const FILTER_DEFAULTS = { search: '', role: 'ALL', status: 'ALL', verify: 'ALL' }
const ROLE_FILTERS = new Set(['ALL', 'USER', 'VOLUNTEER', 'ADMIN'])
const STATUS_FILTERS = new Set(['ALL', 'ACTIVE', 'SUSPENDED', 'DELETED'])
const VERIFY_FILTERS = new Set(['ALL', 'VERIFIED', 'PENDING', 'NEED_MORE_INFO', 'REJECTED', 'NONE'])

function generateSystemPassword() {
  let out = ''
  for (let i = 0; i < 10; i += 1) out += PASS_CHARS[Math.floor(Math.random() * PASS_CHARS.length)]
  return out
}

function createInitialForm(detail) {
  return {
    fullName: detail?.fullName || '',
    email: detail?.email || '',
    phone: detail?.phone || '',
    dob: detail?.dob || '',
    addressText: detail?.addressText || '',
    notes: detail?.notes || '',
    sendActivation: true,
    forcePasswordChange: true,
    role: detail?.role || 'USER',
    status: detail?.status || 'ACTIVE',
    systemPassword: detail ? '' : generateSystemPassword(),
    volunteer: {
      verifiedStatus: detail?.volunteerProfile?.verifiedStatus || 'PENDING',
      availableStatus: detail?.volunteerProfile?.availableStatus || 'AVAILABLE',
      cccdNumber: detail?.volunteerProfile?.cccdNumber || '',
      driverLicenseNo: detail?.volunteerProfile?.driverLicenseNo || '',
      emergencyName: detail?.volunteerProfile?.emergencyName || '',
      emergencyPhone: detail?.volunteerProfile?.emergencyPhone || '',
      skillsNote: detail?.volunteerProfile?.skillsNote || '',
      areaNote: detail?.volunteerProfile?.areaNote || '',
      skillsCodes: detail?.volunteerProfile?.skillsCodes || [],
      areaCodes: detail?.volunteerProfile?.areaCodes || [],
    },
  }
}

function collectVerifyIssues(detail) {
  const profile = detail?.volunteerProfile
  const issues = []
  if (!profile) {
    issues.push('Chưa có hồ sơ tình nguyện viên')
    return issues
  }
  if (!String(profile.cccdNumber || '').trim()) issues.push('Thiếu số CCCD')
  if (!String(profile.driverLicenseNo || '').trim()) issues.push('Thiếu số GPLX')
  if (!Array.isArray(profile.skillsCodes) || profile.skillsCodes.length === 0) issues.push('Thiếu kỹ năng')
  if (!Array.isArray(profile.areaCodes) || profile.areaCodes.length === 0) issues.push('Thiếu khu vực hoạt động')
  if (!Array.isArray(detail?.files) || detail.files.length === 0) issues.push('Thiếu tệp minh chứng')
  return issues
}

export function useAdminUsersPage() {
  const queryClient = useQueryClient()
  const [filters, setFilters] = useState(FILTER_DEFAULTS)
  const [page, setPage] = useState(0)
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE)
  const [selected, setSelected] = useState([])
  const [drawerUserId, setDrawerUserId] = useState('')
  const [editor, setEditor] = useState({ open: false, mode: 'create', userId: '', form: createInitialForm(null) })
  const [verifyState, setVerifyState] = useState({ open: false, userId: '', verifiedStatus: 'PENDING', availableStatus: 'AVAILABLE', note: '' })
  const [deleteUserId, setDeleteUserId] = useState('')
  const [lightboxFile, setLightboxFile] = useState(null)
  const [formErrors, setFormErrors] = useState({})
  const [verifyError, setVerifyError] = useState('')
  const [actionError, setActionError] = useState('')
  const searchKeyword = filters.search.trim()

  function normalizePick(value, allowed, fallback = 'ALL') {
    const normalized = String(value || '').trim().toUpperCase()
    return allowed.has(normalized) ? normalized : fallback
  }

  function applyFilters(next) {
    setFilters((prev) => ({ ...prev, ...next }))
    setPage(0)
  }

  function setSearch(value) {
    applyFilters({ search: String(value || '') })
  }

  function setRole(value) {
    applyFilters({ role: normalizePick(value, ROLE_FILTERS) })
  }

  function setStatus(value) {
    applyFilters({ status: normalizePick(value, STATUS_FILTERS) })
  }

  function setVerify(value) {
    applyFilters({ verify: normalizePick(value, VERIFY_FILTERS) })
  }

  function resetFilters() {
    setFilters(FILTER_DEFAULTS)
    setPage(0)
  }

  const listQuery = useQuery({
    queryKey: ['admin-users', filters.role, filters.status, filters.verify, searchKeyword, page, pageSize],
    queryFn: () => fetchAdminUsers({ role: filters.role, status: filters.status, verify: filters.verify, q: searchKeyword, page, size: pageSize }),
    placeholderData: (prev) => prev,
    retry: false,
  })

  const drawerDetailQuery = useQuery({
    queryKey: ['admin-user-detail', drawerUserId],
    queryFn: () => fetchAdminUserDetail(drawerUserId),
    enabled: Boolean(drawerUserId),
  })

  const verifyDetailQuery = useQuery({
    queryKey: ['admin-user-detail', verifyState.userId],
    queryFn: () => fetchAdminUserDetail(verifyState.userId),
    enabled: verifyState.open && Boolean(verifyState.userId),
  })

  const verifyIssues = useMemo(() => collectVerifyIssues(verifyDetailQuery.data), [verifyDetailQuery.data])

  const saveMutation = useMutation({
    mutationFn: ({ mode, userId, payload }) => (mode === 'create' ? createAdminUser(payload) : updateAdminUser(userId, payload)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] })
      if (drawerUserId) queryClient.invalidateQueries({ queryKey: ['admin-user-detail', drawerUserId] })
      setEditor({ open: false, mode: 'create', userId: '', form: createInitialForm(null) })
    },
  })

  const statusMutation = useMutation({
    mutationFn: ({ userId, status }) => updateAdminUserStatus(userId, { status, reason: '' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] })
      if (drawerUserId) queryClient.invalidateQueries({ queryKey: ['admin-user-detail', drawerUserId] })
      setDeleteUserId('')
      setSelected([])
    },
  })

  const verifyMutation = useMutation({
    mutationFn: ({ userId, payload }) => verifyAdminVolunteer(userId, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-users'] })
      queryClient.invalidateQueries({ queryKey: ['admin-user-detail', verifyState.userId] })
      setVerifyState({ open: false, userId: '', verifiedStatus: 'PENDING', availableStatus: 'AVAILABLE', note: '' })
      setVerifyError('')
    },
  })

  const totalPages = useMemo(() => Math.max(1, Math.ceil(Number(listQuery.data?.total || 0) / Number(listQuery.data?.size || pageSize))), [listQuery.data, pageSize])

  function updatePageSize(nextSize) {
    const normalized = Number(nextSize)
    if (!PAGE_SIZE_OPTIONS.includes(normalized)) return
    setPageSize(normalized)
    setPage(0)
  }

  async function openEditor(mode, userId = '') {
    if (mode === 'create') {
      setEditor({ open: true, mode: 'create', userId: '', form: createInitialForm(null) })
      setFormErrors({})
      setVerifyError('')
      setActionError('')
      return
    }
    try {
      const detail = await queryClient.fetchQuery({ queryKey: ['admin-user-detail', userId], queryFn: () => fetchAdminUserDetail(userId) })
      setEditor({ open: true, mode: 'edit', userId, form: createInitialForm(detail) })
      setFormErrors({})
      setVerifyError('')
      setActionError('')
    } catch (error) {
      setActionError(String(error?.message || 'Không thể tải chi tiết tài khoản.'))
    }
  }

  function validateForm() {
    const next = {}
    if (!String(editor.form.fullName || '').trim()) next.fullName = 'Vui lòng nhập họ tên.'
    const email = String(editor.form.email || '').trim()
    const phone = String(editor.form.phone || '').trim()
    if (!email && !phone) next.email = 'Cần email hoặc số điện thoại.'
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(email)) next.email = 'Email không hợp lệ.'
    if (phone && !/^(0|\+84)\d{9}$/.test(phone)) next.phone = 'Số điện thoại không hợp lệ.'
    if (editor.form.role === 'VOLUNTEER') {
      const cccd = String(editor.form.volunteer?.cccdNumber || '').trim()
      const emergencyPhone = String(editor.form.volunteer?.emergencyPhone || '').trim()
      if (cccd && !/^\d{12}$/.test(cccd)) next.cccdNumber = 'CCCD cần đúng 12 chữ số.'
      if (emergencyPhone && !/^(0|\+84)\d{9}$/.test(emergencyPhone)) next.emergencyPhone = 'SĐT khẩn cấp không hợp lệ.'
    }
    setFormErrors(next)
    return Object.keys(next).length === 0
  }

  function submitEditor() {
    if (!validateForm()) return
    const payload = { ...editor.form, volunteer: editor.form.role === 'VOLUNTEER' ? editor.form.volunteer : null }
    saveMutation.mutate({ mode: editor.mode, userId: editor.userId, payload })
  }

  function submitVerify() {
    if (!verifyState.userId) {
      setVerifyError('Không xác định được tài khoản cần xét duyệt.')
      return
    }
    if (verifyDetailQuery.isLoading || verifyDetailQuery.isFetching) {
      setVerifyError('Đang tải hồ sơ tình nguyện viên, vui lòng thử lại sau ít giây.')
      return
    }
    if (verifyIssues.length) {
      setVerifyError(`Hồ sơ chưa đầy đủ: ${verifyIssues.join(' · ')}`)
      return
    }
    const note = String(verifyState.note || '').trim()
    if (!note) {
      setVerifyError('Vui lòng nhập ghi chú xét duyệt.')
      return
    }
    setVerifyError('')
    verifyMutation.mutate({
      userId: verifyState.userId,
      payload: { verifiedStatus: verifyState.verifiedStatus, availableStatus: verifyState.availableStatus, note },
    })
  }

  function bulkUpdate(status) {
    Promise.all(selected.map((userId) => statusMutation.mutateAsync({ userId, status }))).catch(() => {})
  }

  function openVerify(userId, defaults = {}) {
    setVerifyError('')
    setVerifyState({
      open: true,
      userId,
      verifiedStatus: defaults.verifiedStatus || 'PENDING',
      availableStatus: defaults.availableStatus || 'AVAILABLE',
      note: '',
    })
  }

  return {
    filters,
    setFilters,
    setSearch,
    setRole,
    setStatus,
    setVerify,
    resetFilters,
    page,
    setPage,
    pageSize,
    pageSizeOptions: PAGE_SIZE_OPTIONS,
    setPageSize: updatePageSize,
    totalPages,
    selected,
    setSelected,
    listQuery,
    drawerUserId,
    setDrawerUserId: (userId) => {
      setActionError('')
      setDrawerUserId(userId)
    },
    drawerDetailQuery,
    editor,
    setEditor,
    formErrors,
    setFormErrors,
    openEditor,
    openVerify,
    submitEditor,
    savePending: saveMutation.isPending,
    verifyState,
    setVerifyState,
    verifyDetailQuery,
    verifyIssues,
    submitVerify,
    verifyError,
    verifyPending: verifyMutation.isPending,
    deleteUserId,
    setDeleteUserId,
    confirmDelete: () => statusMutation.mutate({ userId: deleteUserId, status: 'DELETED' }),
    toggleSuspend: (userId, isSuspended) => statusMutation.mutate({ userId, status: isSuspended ? 'ACTIVE' : 'SUSPENDED' }),
    statusPending: statusMutation.isPending,
    bulkUpdate,
    lightboxFile,
    setLightboxFile,
    actionError,
    errorMessage: saveMutation.error?.message || statusMutation.error?.message || verifyMutation.error?.message || '',
  }
}
