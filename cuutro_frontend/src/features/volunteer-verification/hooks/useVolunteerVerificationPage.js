import { useEffect, useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useSearchParams } from 'react-router-dom'

import { queryKeys } from '../../common/queryKeys'
import { fetchVolunteerVerificationRequests } from '../api/volunteerVerificationApi'
import {
  matchesVolunteerVerificationStatusFilter,
  VOLUNTEER_VERIFICATION_STATUS_FILTER_OPTIONS,
} from '../utils/volunteerVerificationListFilters'

const DEFAULT_PAGE_SIZE = 500

function isValidVerifyStatusFilter(v) {
  return VOLUNTEER_VERIFICATION_STATUS_FILTER_OPTIONS.some((o) => o.value === v)
}

function isOverdueDeadline(deadline) {
  if (!deadline) return false
  const d = new Date(deadline)
  if (Number.isNaN(d.getTime())) return false
  return d.getTime() < Date.now()
}

export function useVolunteerVerificationPage() {
  const [searchParams] = useSearchParams()
  const verifyStatusFromUrl = searchParams.get('verifyStatus')
  const overdueFromUrl = searchParams.get('verifyOverdue')

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState(() =>
    verifyStatusFromUrl && isValidVerifyStatusFilter(verifyStatusFromUrl) ? verifyStatusFromUrl : 'ALL',
  )
  const [overdueOnly, setOverdueOnly] = useState(() => overdueFromUrl === '1')

  useEffect(() => {
    if (verifyStatusFromUrl && isValidVerifyStatusFilter(verifyStatusFromUrl)) {
      setStatusFilter(verifyStatusFromUrl)
    }
  }, [verifyStatusFromUrl])

  useEffect(() => {
    setOverdueOnly(overdueFromUrl === '1')
  }, [overdueFromUrl])

  const listQuery = useQuery({
    queryKey: queryKeys.volunteer.verificationList({ search, page: 0, size: DEFAULT_PAGE_SIZE }),
    queryFn: () => fetchVolunteerVerificationRequests({ q: search, page: 0, size: DEFAULT_PAGE_SIZE }),
  })

  const rowsFromApi = useMemo(() => {
    const items = Array.isArray(listQuery.data?.items) ? listQuery.data.items : []
    return items
  }, [listQuery.data?.items])

  const rows = useMemo(
    () => rowsFromApi
      .filter((row) => matchesVolunteerVerificationStatusFilter(row, statusFilter))
      .filter((row) => (overdueOnly ? isOverdueDeadline(row.deadline) : true)),
    [rowsFromApi, statusFilter, overdueOnly],
  )

  return {
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    overdueOnly,
    rows,
    rowsFromApiCount: Number(listQuery.data?.total ?? rowsFromApi.length),
    listQuery,
  }
}
