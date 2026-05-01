import { authFetchJson } from '../../auth/api/authHttp'

export async function registerVolunteerMultipart(payload, fileMap) {
  const fd = new FormData()
  fd.append(
    'payload',
    new Blob([JSON.stringify(payload)], { type: 'application/json' }),
  )
  if (fileMap.cccdFront) fd.append('cccdFront', fileMap.cccdFront)
  if (fileMap.cccdBack) fd.append('cccdBack', fileMap.cccdBack)
  if (fileMap.driverLicense) fd.append('driverLicense', fileMap.driverLicense)
  const certs = fileMap.certificates || []
  certs.forEach((f) => {
    if (f) fd.append('certificates', f)
  })

  return authFetchJson(
    '/api/volunteer/register',
    { method: 'POST', body: fd },
    { retryOn401: false },
  )
}

export async function fetchVolunteerProfile() {
  return authFetchJson('/api/volunteer/me')
}
