import { useEffect, useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useSearchParams } from 'react-router-dom'

import { queryKeys } from '../../common/queryKeys'
import { fetchVolunteerVerificationRequests } from '../api/volunteerVerificationApi'
import {
  matchesVolunteerVerificationStatusFilter,
  VOLUNTEER_VERIFICATION_STATUS_FILTER_OPTIONS,
} from '../utils/volunteerVerificationListFilters'

function isValidVerifyStatusFilter(v) {
  return VOLUNTEER_VERIFICATION_STATUS_FILTER_OPTIONS.some((o) => o.value === v)
}

export function useVolunteerVerificationPage() {
  const [searchParams] = useSearchParams()
  const verifyStatusFromUrl = searchParams.get('verifyStatus')

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState(() =>
    verifyStatusFromUrl && isValidVerifyStatusFilter(verifyStatusFromUrl) ? verifyStatusFromUrl : 'ALL',
  )

  useEffect(() => {
    if (verifyStatusFromUrl && isValidVerifyStatusFilter(verifyStatusFromUrl)) {
      setStatusFilter(verifyStatusFromUrl)
    }
  }, [verifyStatusFromUrl])

  const listQuery = useQuery({
    queryKey: queryKeys.volunteer.verificationList({ search }),
    queryFn: () => fetchVolunteerVerificationRequests({ q: search, page: 0, size: 25 }),
  })

  const rowsFromApi = useMemo(() => {
    const items = Array.isArray(listQuery.data?.items) ? listQuery.data.items : []
    return items
  }, [listQuery.data?.items])

  const rows = useMemo(
    () => rowsFromApi.filter((row) => matchesVolunteerVerificationStatusFilter(row, statusFilter)),
    [rowsFromApi, statusFilter],
  )

  return {
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    rows,
    rowsFromApiCount: rowsFromApi.length,
    listQuery,
  }
}
