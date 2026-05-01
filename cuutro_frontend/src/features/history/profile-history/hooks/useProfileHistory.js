import { useMemo } from 'react'
import { useQuery } from '@tanstack/react-query'
import { fetchMyReliefHistory } from '../api/profileHistoryApi'

function normalizeRow(item) {
  return {
    id: item?.id || '',
    title: item?.title || 'Yêu cầu hỗ trợ',
    status: item?.status || 'SUBMITTED',
    severity: item?.severity || 'MEDIUM',
    createdAt: item?.createdAt || '',
  }
}

export function useProfileHistory(limit = 5) {
  const query = useQuery({
    queryKey: ['profile-relief-history'],
    queryFn: fetchMyReliefHistory,
  })

  const rows = useMemo(() => {
    const list = Array.isArray(query.data) ? query.data.map(normalizeRow) : []
    return list.slice(0, limit)
  }, [query.data, limit])

  return { ...query, rows }
}
