import { authFetchJson } from '../../auth/api/authHttp'

export function fetchBankLedger({ accountNo, limit = 100 } = {}) {
  const search = new URLSearchParams()
  if (accountNo) search.set('accountNo', accountNo)
  if (limit) search.set('limit', String(limit))
  const qs = search.toString()
  return authFetchJson(`/api/public/bank-ledger${qs ? `?${qs}` : ''}`, { method: 'GET' }, { skipAuth: true })
}
