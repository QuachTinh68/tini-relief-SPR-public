import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import logo from '../assets/images/logos/logo.png'
import Footer from '../components/landing/Footer'
import FloatingNavbar from '../components/shared/FloatingNavbar'
import VolunteerEmergencyFields from '../components/volunteer/ui/VolunteerEmergencyFields'
import VolunteerReviewPanel from '../components/volunteer/ui/VolunteerReviewPanel'
import VolunteerSkillsFields from '../components/volunteer/ui/VolunteerSkillsFields'
import VolunteerStepIntro from '../components/volunteer/ui/VolunteerStepIntro'
import VolunteerSubmittedSuccess from '../components/volunteer/ui/VolunteerSubmittedSuccess'
import VolunteerSuccessModal from '../components/volunteer/ui/VolunteerSuccessModal'
import VolunteerAccountFields from '../components/volunteer/ui/VolunteerAccountFields'
import VolunteerWizardFooter from '../components/volunteer/ui/VolunteerWizardFooter'
import VolunteerWizardSteps from '../components/volunteer/ui/VolunteerWizardSteps'
import { getAuthSession, onAuthSessionChange } from '../features/auth/api/authStorage'
import { useVolunteerSubmit } from '../features/volunteer-registration/hooks/useVolunteerSubmit'
import { useVolunteerWizard } from '../features/volunteer-registration/hooks/useVolunteerWizard'
import { mergeVolunteerDataFromAuthUser } from '../features/volunteer-registration/utils/mergeVolunteerDataFromAuthUser'
import { toFieldErrorMap, validateStep } from '../features/volunteer-registration/utils/volunteerFormValidation'

import '../assets/styles/landing/Page.css'
import '../features/volunteer-registration/styles/volunteerRegistration.css'

const MAX_STEP = 3

export default function VolunteerRegistrationPage() {
  const navigate = useNavigate()
  const initialSession = getAuthSession()
  const initialRole = String(initialSession?.user?.role || '').toUpperCase()

  const {
    step,
    setStep,
    submitted,
    setSubmitted,
    applicationId,
    setApplicationId,
    data,
    updateField,
    updateFiles,
    updateFileNames,
    toggleInArray,
    setData,
  } = useVolunteerWizard()

  const [accountLinked, setAccountLinked] = useState(() =>
    Boolean(getAuthSession()?.refreshToken && getAuthSession()?.user),
  )
  const [isAdminAccount, setIsAdminAccount] = useState(initialRole === 'ADMIN' || initialRole === 'ROLE_ADMIN')

  useEffect(() => {
    function syncFromSession() {
      const session = getAuthSession()
      const user = session?.user
      setAccountLinked(Boolean(session?.refreshToken && user))
      const role = String(user?.role || '').toUpperCase()
      setIsAdminAccount(role === 'ADMIN' || role === 'ROLE_ADMIN')
      if (user) {
        setData((prev) => mergeVolunteerDataFromAuthUser(prev, user))
      }
    }
    syncFromSession()
    return onAuthSessionChange(syncFromSession)
  }, [setData])

  useEffect(() => {
    setShowStepErrors(false)
    setTouched({})
  }, [step])

  const { submitting, submit } = useVolunteerSubmit()
  const [toast, setToast] = useState(null)
  const [modalOpen, setModalOpen] = useState(false)
  const [modalBody, setModalBody] = useState('')
  const [showStepErrors, setShowStepErrors] = useState(false)
  const [touched, setTouched] = useState({})

  const showToast = useCallback((title, msg) => {
    const id = Date.now()
    setToast({ id, title, msg })
    window.setTimeout(() => setToast((t) => (t?.id === id ? null : t)), 3300)
  }, [])

  const stepErrors = useMemo(() => validateStep(step, data), [step, data])
  const invalidNames = useMemo(() => new Set(stepErrors.map(([n]) => n)), [stepErrors])
  const fieldErrors = useMemo(() => toFieldErrorMap(stepErrors), [stepErrors])

  const touchedStepErrors = useMemo(() => {
    return stepErrors.filter(([name]) => Boolean(touched?.[name]))
  }, [stepErrors, touched])

  const touchedInvalidNames = useMemo(
    () => new Set(touchedStepErrors.map(([n]) => n)),
    [touchedStepErrors],
  )

  const touchedFieldErrors = useMemo(() => toFieldErrorMap(touchedStepErrors), [touchedStepErrors])

  function handleChange(name, value) {
    if (showStepErrors) setShowStepErrors(false)
    updateField(name, value)
  }

  function handleBlur(name) {
    setTouched((cur) => ({ ...cur, [name]: true }))
  }

  function handleFileSlot(key, fileList) {
    const f = fileList?.[0]
    if (!f) return
    updateFiles({ [key]: f })
    updateFileNames({ [key]: f.name })
    showToast('Đã thêm tệp', f.name)
  }

  function handleRemoveFile(key, ev) {
    ev.preventDefault()
    ev.stopPropagation()
    updateFiles({ [key]: null })
    updateFileNames({ [key]: '' })
    showToast('Đã xóa tệp', 'Bạn có thể chọn lại tệp khác.')
  }

  function handleCertFiles(fileList) {
    const list = fileList ? [...fileList] : []
    updateFiles({ certificate: list })
    updateFileNames({ certificate: list.map((f) => f.name).join(', ') })
    showToast('Đã thêm tệp', `${list.length} tệp`)
  }

  function handleRemoveCerts(ev) {
    ev.preventDefault()
    ev.stopPropagation()
    updateFiles({ certificate: [] })
    updateFileNames({ certificate: '' })
  }

  function tryNext() {
    if (stepErrors.length) {
      setShowStepErrors(true)
      showToast('Chưa thể tiếp tục', stepErrors[0][1])
      return
    }
    setStep(Math.min(MAX_STEP, step + 1))
    setShowStepErrors(false)
    showToast('Đã lưu bước', 'Thông tin được lưu tạm trong trình duyệt.')
  }

  async function trySubmit() {
    if (isAdminAccount) {
      showToast('Không thể gửi đăng ký', 'Tài khoản Admin không được đăng ký làm tình nguyện viên.')
      return
    }
    const errs = validateStep(MAX_STEP, data)
    if (errs.length) {
      setShowStepErrors(true)
      showToast('Chưa thể gửi', errs[0][1])
      return
    }
    try {
      await submit(data, () => {
        const id = `VOL-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 9000) + 1000)}`
        setApplicationId(id)
        setSubmitted(true)
        const region = (data.area || [])[0] || 'khu vực đã chọn'
        const msg =
          `Hồ sơ đăng ký tình nguyện viên của bạn đã được gửi thành công. ` +
          `Đội điều phối tại ${region} sẽ liên hệ với bạn qua số điện thoại hoặc email khi có nhiệm vụ phù hợp.`
        setModalBody(msg)
        setModalOpen(true)
        showToast('Đã gửi đăng ký', 'Hồ sơ chuyển sang trạng thái chờ Admin xét duyệt.')
      })
    } catch (e) {
      showToast('Lỗi', e.message)
    }
  }

  return (
    <div className="t3-page volunteer-reg-page">
      <FloatingNavbar brandLabel="TiNi Relief" brandLogoSrc={logo} />
      <main className="t3-main volunteer-reg-main">
        <div className="page">
        <section className="layout" id="form">
          <article className="panel">
            {isAdminAccount ? (
              <>
                <div className="panel-title">Đăng ký tình nguyện viên</div>
                <div className="notice red" style={{ marginTop: 12 }}>
                  Tài khoản Admin không được phép đăng ký làm tình nguyện viên để tránh xung đột vai trò và lỗi dữ liệu.
                </div>
                <div style={{ marginTop: 14 }}>
                  <button type="button" className="btn secondary" onClick={() => navigate('/admin')}>
                    Quay về Dashboard Admin
                  </button>
                </div>
              </>
            ) : (
              <>
            <div className="panel-header">
              <div>
                <div className="panel-title">Hồ sơ đăng ký tình nguyện viên</div>
              </div>
              <span className="badge green">
                <i className="fa-solid fa-floppy-disk" aria-hidden /> Tự động lưu
              </span>
            </div>
            <VolunteerWizardSteps currentStep={step} onGo={(i) => setStep(i)} />
            {!submitted ? (
              <>
                {step === 0 && (
                  <>
                    <VolunteerStepIntro step={0} />
                    <VolunteerAccountFields
                      data={data}
                      onChange={handleChange}
                      onBlurField={handleBlur}
                      onFiles={handleFileSlot}
                      onRemoveFile={handleRemoveFile}
                      invalidNames={showStepErrors ? invalidNames : touchedInvalidNames}
                      fieldErrors={showStepErrors ? fieldErrors : touchedFieldErrors}
                    />
                  </>
                )}
                {step === 1 && (
                  <>
                    <VolunteerStepIntro step={1} />
                    <VolunteerSkillsFields
                      data={data}
                      onChange={handleChange}
                      onToggle={toggleInArray}
                      invalidNames={showStepErrors ? invalidNames : new Set()}
                      fieldErrors={showStepErrors ? fieldErrors : {}}
                    />
                  </>
                )}
                {step === 2 && (
                  <>
                    <VolunteerStepIntro step={2} />
                    <VolunteerEmergencyFields
                      data={data}
                      onChange={handleChange}
                      onBlurField={handleBlur}
                      onConsent={(k, v) => updateField(k, v)}
                      onCertFiles={handleCertFiles}
                      onRemoveCerts={handleRemoveCerts}
                      invalidNames={showStepErrors ? invalidNames : touchedInvalidNames}
                      fieldErrors={showStepErrors ? fieldErrors : touchedFieldErrors}
                    />
                  </>
                )}
                {step === 3 && (
                  <>
                    <VolunteerStepIntro step={3} />
                    <VolunteerReviewPanel data={data} />
                  </>
                )}
                <VolunteerWizardFooter
                  step={step}
                  maxStep={MAX_STEP}
                  submitting={submitting}
                  onBack={() => {
                    if (step > 0) {
                      setStep(Math.max(0, step - 1))
                      return
                    }
                    if (window.history.length > 1) {
                      navigate(-1)
                      return
                    }
                    navigate('/')
                  }}
                  onDraft={() => showToast('Đã lưu nháp', 'Bạn có thể quay lại tiếp tục hoàn thiện hồ sơ.')}
                  onNext={tryNext}
                  onSubmit={trySubmit}
                />
              </>
            ) : (
              <VolunteerSubmittedSuccess
                applicationId={applicationId}
                onToast={showToast}
                onGoHome={() => navigate('/')}
              />
            )}
              </>
            )}
          </article>
        </section>
        </div>
      </main>

      <div className="toast-area" aria-live="polite">
        {toast && (
          <div className="toast">
            <strong>{toast.title}</strong>
            <p>{toast.msg}</p>
          </div>
        )}
      </div>

      <VolunteerSuccessModal
        open={modalOpen}
        bodyText={modalBody}
        onCloseOverlay={() => setModalOpen(false)}
        onHome={() => {
          setModalOpen(false)
          navigate('/')
        }}
        onClose={() => setModalOpen(false)}
      />

      <Footer />
    </div>
  )
}
