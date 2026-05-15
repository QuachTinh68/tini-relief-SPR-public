import { useCallback, useEffect, useMemo, useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import { queryKeys } from '../../common/queryKeys'
import {
  startVolunteerTask,
  submitVolunteerTask,
} from '../../volunteer-dashboard/api/volunteerDashboardApi'
import { fetchVolunteerVerificationRequests } from '../../volunteer-verification/api/volunteerVerificationApi'
import { matchesVolunteerVerificationStatusFilter } from '../../volunteer-verification/utils/volunteerVerificationListFilters'
import { fetchVolunteerScheduleEvents } from '../api/volunteerScheduleApi'
import {
  loadLocalReminderEvents,
  persistLocalReminder,
} from '../utils/scheduleLocalReminders'
import { addDays, iso, parseYmd, startDay } from '../utils/scheduleDateUtils'

function normalizeRemote(row) {
  return {
    ...row,
    startAt: row.startAt,
    endAt: row.endAt,
  }
}

function eventMatchesFilters(e, typeFilter, statusFilter, q) {
  const t = String(typeFilter || 'ALL').toUpperCase()
  const s = String(statusFilter || 'ALL').toUpperCase()
  const needle = q.toLowerCase().trim()
  if (t !== 'ALL' && String(e.uiType).toUpperCase() !== t) return false
  if (s !== 'ALL' && String(e.status).toUpperCase() !== s) return false
  if (!needle) return true
  const hay = [e.id, e.title, e.campaignName, e.location, e.refId, e.contact, e.adminNote].join(' ').toLowerCase()
  return hay.includes(needle)
}

function eventsOnDay(events, d) {
  const a = startDay(d)
  const b = addDays(a, 1)
  return events
    .filter((e) => new Date(e.startAt) < b && new Date(e.endAt) > a)
    .sort((x, y) => new Date(x.startAt) - new Date(y.startAt))
}

function eventsInRange(events, a, b) {
  return events
    .filter((e) => new Date(e.startAt) < b && new Date(e.endAt) > a)
    .sort((x, y) => new Date(x.startAt) - new Date(y.startAt))
}

/** Matches schedule toolbar options (removed RECEIPT / DUTY / DELIVERY filters). */
const SCHEDULE_TYPE_FILTER_OPTIONS = new Set([
  'ALL',
  'VERIFY',
  'CAMPAIGN',
  'CAMPAIGN_MANAGE',
  'REPORT',
  'REMINDER',
])

const DEFAULT_VERIFY_KPI_SIZE = 500

export function useVolunteerSchedule() {
  const queryClient = useQueryClient()
  const [reminderTick, setReminderTick] = useState(0)
  const [view, setView] = useState('month')
  const [cursor, setCursor] = useState(() => iso(new Date()))
  const [selectedDate, setSelectedDate] = useState(() => iso(new Date()))
  const [typeFilter, setTypeFilterRaw] = useState('ALL')
  const setTypeFilter = useCallback((v) => {
    const x = String(v || 'ALL').toUpperCase()
    setTypeFilterRaw(SCHEDULE_TYPE_FILTER_OPTIONS.has(x) ? x : 'ALL')
  }, [])
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [searchInput, setSearchInput] = useState('')
  const [detailEvent, setDetailEvent] = useState(null)
  const [reminderOpen, setReminderOpen] = useState(false)
  const [toasts, setToasts] = useState([])

  const eventsQuery = useQuery({
    queryKey: queryKeys.volunteer.scheduleEvents(),
    queryFn: fetchVolunteerScheduleEvents,
    staleTime: 20_000,
  })

  const verificationKpiQuery = useQuery({
    queryKey: queryKeys.volunteer.verificationList({ search: '', page: 0, size: DEFAULT_VERIFY_KPI_SIZE, scope: 'schedule' }),
    queryFn: () => fetchVolunteerVerificationRequests({ q: '', page: 0, size: DEFAULT_VERIFY_KPI_SIZE }),
    staleTime: 20_000,
  })

  const verificationOpenCount = useMemo(() => {
    const items = Array.isArray(verificationKpiQuery.data?.items) ? verificationKpiQuery.data.items : []
    return items.filter((row) => matchesVolunteerVerificationStatusFilter(row, 'FIELD_VERIFYING_OPEN')).length
  }, [verificationKpiQuery.data])

  const localReminders = useMemo(() => {
    void reminderTick
    return loadLocalReminderEvents()
  }, [reminderTick])

  const allEvents = useMemo(() => {
    const remote = (eventsQuery.data || []).map(normalizeRemote)
    return [...remote, ...localReminders]
  }, [eventsQuery.data, localReminders])

  const filtered = useMemo(
    () => allEvents.filter((e) => eventMatchesFilters(e, typeFilter, statusFilter, searchInput)),
    [allEvents, typeFilter, statusFilter, searchInput],
  )

  const toast = useCallback((title, message) => {
    const id = `${Date.now()}`
    setToasts((prev) => [...prev, { id, title, message }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 3300)
  }, [])

  const taskMutation = useMutation({
    mutationFn: async ({ taskId, action }) => {
      if (action === 'start') return startVolunteerTask(taskId)
      return submitVolunteerTask(taskId)
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['volunteer'] })
      eventsQuery.refetch()
      toast('Đã cập nhật', 'Trạng thái đã đồng bộ với các trang nghiệp vụ.')
    },
    onError: (err) => {
      toast('Không thực hiện được', err?.message || 'Thử lại sau.')
    },
  })

  const movePeriod = useCallback(
    (k) => {
      const c = parseYmd(cursor)
      if (view === 'day') setCursor(iso(addDays(c, k)))
      else if (view === 'week') setCursor(iso(addDays(c, k * 7)))
      else if (view === 'month') setCursor(iso(new Date(c.getFullYear(), c.getMonth() + k, 1)))
      else setCursor(iso(new Date(c.getFullYear() + k, 0, 1)))
    },
    [cursor, view],
  )

  const goToday = useCallback(() => {
    const t = iso(new Date())
    setCursor(t)
    setSelectedDate(t)
  }, [])

  const setViewWrap = useCallback((v) => {
    setView(v)
    if (v === 'day' || v === 'week') setCursor(selectedDate)
  }, [selectedDate])

  useEffect(() => {
    const x = String(typeFilter || 'ALL').toUpperCase()
    if (!SCHEDULE_TYPE_FILTER_OPTIONS.has(x)) setTypeFilterRaw('ALL')
  }, [typeFilter])

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setReminderOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const saveReminder = useCallback(
    (payload) => {
      persistLocalReminder(payload)
      setReminderTick((x) => x + 1)
      setReminderOpen(false)
      if (payload.startAt) setSelectedDate(iso(new Date(payload.startAt)))
      toast('Đã thêm nhắc hẹn', payload.title)
    },
    [toast],
  )

  return {
    loading: eventsQuery.isLoading,
    error: eventsQuery.error?.message,
    verificationOpenCount,
    view,
    setView: setViewWrap,
    cursor,
    setCursor,
    selectedDate,
    selectDate: setSelectedDate,
    typeFilter,
    setTypeFilter,
    statusFilter,
    setStatusFilter,
    searchInput,
    setSearchInput,
    filtered,
    eventsOnDay: (d) => eventsOnDay(filtered, d),
    eventsInRange: (a, b) => eventsInRange(filtered, a, b),
    movePeriod,
    goToday,
    detailEvent,
    setDetailEvent,
    reminderOpen,
    setReminderOpen,
    saveReminder,
    toasts,
    toast,
    startTask: (taskId) => taskMutation.mutate({ taskId, action: 'start' }),
    submitTask: (taskId) => taskMutation.mutate({ taskId, action: 'submit' }),
    taskBusy: taskMutation.isPending,
  }
}
