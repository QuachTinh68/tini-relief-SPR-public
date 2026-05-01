import { useCallback, useEffect, useMemo, useState } from 'react'

import { getAuthSession, onAuthSessionChange } from '../../auth/api/authStorage'
import { validateStep } from '../utils/volunteerFormValidation'

const LS_KEY = 'tini_volunteer_registration_v1'

export function defaultData() {
  return {
    full_name: '',
    email: '',
    phone: '',
    dob: '',
    address_text: '',
    cccd_number: '',
    driver_license_no: '',
    has_driver_license: 'NO',
    emergency_name: '',
    emergency_phone: '',
    skills: [],
    skills_note: '',
    skills_other: '',
    area: [],
    area_note: '',
    area_other: '',
    available_status: 'AVAILABLE',
    verified_status: 'PENDING',
    preferred_shift: 'ANY',
    available_days: [],
    available_slots: [],
    experience_note: '',
    consent_truth: false,
    consent_safety: false,
    consent_privacy: false,
    consent_contact: false,
    files: {
      cccd_front: null,
      cccd_back: null,
      driver_license: null,
      certificate: [],
    },
    fileNames: {
      cccd_front: '',
      cccd_back: '',
      driver_license: '',
      certificate: '',
    },
  }
}

function resolveStorageKey(session) {
  const id = session?.user?.id
  const email = session?.user?.email
  const owner = id || email || 'guest'
  return `${LS_KEY}:${owner}`
}

function parseStored(raw) {
  if (!raw) return null
  try {
    return JSON.parse(raw)
  } catch {
    return null
  }
}

function loadInitial(storageKey) {
  try {
    const scoped = parseStored(localStorage.getItem(storageKey))
    if (!scoped) {
      // Backward compatibility: chỉ guest mới đọc key cũ dùng chung.
      if (storageKey.endsWith(':guest')) {
        const legacy = parseStored(localStorage.getItem(LS_KEY))
        if (legacy) {
          return {
            step: typeof legacy.step === 'number' ? legacy.step : 0,
            submitted: !!legacy.submitted,
            applicationId: legacy.applicationId || '',
            data: { ...defaultData(), ...(legacy.data || {}) },
          }
        }
      }
      return { step: 0, submitted: false, applicationId: '', data: defaultData() }
    }
    return {
      step: typeof scoped.step === 'number' ? scoped.step : 0,
      submitted: !!scoped.submitted,
      applicationId: scoped.applicationId || '',
      data: { ...defaultData(), ...(scoped.data || {}) },
    }
  } catch {
    return { step: 0, submitted: false, applicationId: '', data: defaultData() }
  }
}

export function useVolunteerWizard() {
  const [storageKey, setStorageKey] = useState(() => resolveStorageKey(getAuthSession()))
  const [step, setStep] = useState(() => loadInitial(storageKey).step)
  const [submitted, setSubmitted] = useState(() => loadInitial(storageKey).submitted)
  const [applicationId, setApplicationId] = useState(() => loadInitial(storageKey).applicationId)
  const [data, setData] = useState(() => loadInitial(storageKey).data)

  useEffect(() => {
    const syncStorageKey = () => {
      setStorageKey(resolveStorageKey(getAuthSession()))
    }
    syncStorageKey()
    return onAuthSessionChange(syncStorageKey)
  }, [])

  useEffect(() => {
    const next = loadInitial(storageKey)
    setStep(next.step)
    setSubmitted(next.submitted)
    setApplicationId(next.applicationId)
    setData(next.data)
  }, [storageKey])

  useEffect(() => {
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify({ step, submitted, applicationId, data }),
      )
    } catch {
      /* ignore */
    }
  }, [storageKey, step, submitted, applicationId, data])

  const updateField = useCallback((key, value) => {
    setData((prev) => ({ ...prev, [key]: value }))
  }, [])

  const updateFiles = useCallback((partial) => {
    setData((prev) => ({
      ...prev,
      files: { ...prev.files, ...partial },
    }))
  }, [])

  const updateFileNames = useCallback((partial) => {
    setData((prev) => ({
      ...prev,
      fileNames: { ...prev.fileNames, ...partial },
    }))
  }, [])

  const toggleInArray = useCallback((key, value, checked) => {
    setData((prev) => {
      const cur = prev[key] || []
      const next = checked ? [...cur, value] : cur.filter((x) => x !== value)
      return { ...prev, [key]: next }
    })
  }, [])

  const resetAll = useCallback(() => {
    localStorage.removeItem(storageKey)
    setStep(0)
    setSubmitted(false)
    setApplicationId('')
    setData(defaultData())
  }, [storageKey])

  const completionPercent = useMemo(() => {
    const ok0 = validateStep(0, data).length === 0
    const ok1 = validateStep(1, data).length === 0
    const ok2 = validateStep(2, data).length === 0
    return Math.round(([ok0, ok1, ok2].filter(Boolean).length / 3) * 100)
  }, [data])

  return {
    step,
    setStep,
    submitted,
    setSubmitted,
    applicationId,
    setApplicationId,
    data,
    setData,
    updateField,
    updateFiles,
    updateFileNames,
    toggleInArray,
    resetAll,
    completionPercent,
  }
}
