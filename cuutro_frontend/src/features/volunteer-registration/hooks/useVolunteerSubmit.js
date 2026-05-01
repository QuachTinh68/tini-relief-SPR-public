import { useState } from 'react'

import { setAuthSession } from '../../auth/api/authStorage'
import { resolveClientErrorMessage } from '../../common/utils/apiError'
import { registerVolunteerMultipart } from '../api/volunteerRegistrationApi'
import { buildVolunteerRegistrationPayload } from '../utils/buildVolunteerPayload'

export function useVolunteerSubmit() {
  const [submitting, setSubmitting] = useState(false)

  async function submit(data, onSuccess) {
    setSubmitting(true)
    try {
      const payload = buildVolunteerRegistrationPayload(data)
      const fileMap = {
        cccdFront: data.files?.cccd_front || null,
        cccdBack: data.files?.cccd_back || null,
        driverLicense: data.files?.driver_license || null,
        certificates: Array.isArray(data.files?.certificate) ? data.files.certificate : [],
      }
      const auth = await registerVolunteerMultipart(payload, fileMap)
      setAuthSession(auth)
      onSuccess(auth)
    } catch (e) {
      throw new Error(resolveClientErrorMessage(e, 'Không thể gửi đăng ký.'))
    } finally {
      setSubmitting(false)
    }
  }

  return { submitting, submit }
}
