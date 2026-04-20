import { useCallback, useEffect, useMemo, useState } from 'react'

import { haversineKm } from '../../utils/geo'
import CampaignSignatureModal from './CampaignSignatureModal'
import OpenWizardStepOne from './OpenWizardStepOne'
import OpenWizardStepThree from './OpenWizardStepThree'
import OpenWizardStepTwo from './OpenWizardStepTwo'

function buildChecklistItems(ck, campaignStatus) {
  if (!ck) return []
  const opened = String(campaignStatus || '').toUpperCase() === 'FUNDRAISING_OPEN'
  return [
    { label: 'Đã có tên chiến dịch', ok: ck.hasName },
    { label: 'Đã có thời gian hợp lệ', ok: ck.hasValidSchedule },
    { label: 'Có ít nhất 1 nhu cầu', ok: ck.hasNeeds },
    { label: 'Có đầu mối phụ trách', ok: ck.hasTeam },
    { label: 'Có điểm vận hành tối thiểu', ok: ck.hasOperationPoints },
    { label: 'Campaign chưa mở trước đó', ok: ck.isReadyStatus || opened },
  ]
}

export default function AdminCampaignOpenWizard({
  open,
  onClose,
  campaignName,
  yeuCauShortId,
  areaLabel,
  yeuLat,
  yeuLng,
  checklist,
  mailRecipients,
  defaultSubject,
  defaultMessage,
  onSend,
  sending,
  campaignStatus,
}) {
  const [step, setStep] = useState(1)
  const [search, setSearch] = useState('')
  const [nearOnly, setNearOnly] = useState(false)
  const [quickFilter, setQuickFilter] = useState('DEFAULT')
  const [selectedIds, setSelectedIds] = useState(() => new Set())
  const [subject, setSubject] = useState('')
  const [message, setMessage] = useState('')
  const [signatureMode, setSignatureMode] = useState('VISUAL_QR')
  const [attachPdf, setAttachPdf] = useState(true)
  const [sendCopy, setSendCopy] = useState(false)
  const [saveAudit, setSaveAudit] = useState(true)
  const [sendTestFirst, setSendTestFirst] = useState(false)
  const [sendResult, setSendResult] = useState(null)
  const [sigOpen, setSigOpen] = useState(false)
  const [signaturePng, setSignaturePng] = useState('')

  const checklistItems = useMemo(() => buildChecklistItems(checklist, campaignStatus), [checklist, campaignStatus])

  useEffect(() => {
    if (!open) return
    setStep(1)
    setSearch('')
    setNearOnly(false)
    setQuickFilter('DEFAULT')
    setSendResult(null)
    setSignaturePng('')
    setSubject(defaultSubject || '')
    setMessage(defaultMessage || '')
    setSignatureMode('VISUAL_QR')
    setAttachPdf(true)
    setSendCopy(false)
    setSaveAudit(true)
    setSendTestFirst(false)
    const s = new Set()
    ;(mailRecipients || []).forEach((r) => {
      if (r.email && (r.accountRole === 'ADMIN' || r.assignedToCampaign)) {
        s.add(r.userId)
      }
    })
    setSelectedIds(s)
  }, [open, mailRecipients, defaultSubject, defaultMessage])

  const applyQuickFilter = useCallback(
    (mode) => {
      const s = new Set()
      const rows = mailRecipients || []
      if (mode === 'DEFAULT') {
        rows.forEach((r) => {
          if (r.email && (r.accountRole === 'ADMIN' || r.assignedToCampaign)) s.add(r.userId)
        })
      } else if (mode === 'ADMIN') {
        rows.forEach((r) => {
          if (r.email && r.accountRole === 'ADMIN') s.add(r.userId)
        })
      } else if (mode === 'VOLUNTEER') {
        rows.forEach((r) => {
          if (r.email && r.accountRole === 'VOLUNTEER') s.add(r.userId)
        })
      } else if (mode === 'AREA' || mode === 'FOLLOWER') {
        rows.forEach((r) => {
          if (r.email && r.assignedToCampaign) s.add(r.userId)
        })
      }
      setSelectedIds(s)
    },
    [mailRecipients]
  )

  const onQuickFilterChange = (v) => {
    setQuickFilter(v)
    applyQuickFilter(v)
  }

  const recipientRows = useMemo(() => {
    const q = search.trim().toLowerCase()
    const centerLat = yeuLat != null ? Number(yeuLat) : null
    const centerLng = yeuLng != null ? Number(yeuLng) : null
    return (mailRecipients || [])
      .map((r) => {
        let distanceKm = null
        if (centerLat != null && centerLng != null && r.lat != null && r.lng != null) {
          distanceKm = haversineKm(centerLat, centerLng, Number(r.lat), Number(r.lng))
        }
        return { ...r, distanceKm }
      })
      .filter((r) => {
        if (nearOnly) {
          if (r.assignedToCampaign) return true
          if (distanceKm != null && Number.isFinite(distanceKm) && distanceKm <= 40) return true
          return false
        }
        return true
      })
      .filter((r) => {
        if (!q) return true
        const hay = `${r.fullName || ''} ${r.email || ''} ${r.accountRole || ''} ${r.addressHint || ''}`.toLowerCase()
        return hay.includes(q)
      })
  }, [mailRecipients, search, nearOnly, yeuLat, yeuLng])

  const toggleRecipient = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const previewText = useMemo(() => {
    const needs = '' // optional: could pass needs lines from parent
    return [
      'Kính gửi Anh/Chị,',
      '',
      'TiNi Relief thông báo chiến dịch sau đã được mở:',
      `Chiến dịch: ${campaignName || '—'}`,
      `Mã: ${yeuCauShortId || '—'}`,
      `Địa bàn: ${areaLabel || '—'}`,
      `Trạng thái: ${campaignStatus || '—'}`,
      needs,
      '',
      `Lời nhắn: ${message || '—'}`,
      '',
      attachPdf ? `Kiểu ký: ${signatureMode} (verify_token + document_hash do máy chủ tạo khi gửi)` : 'Không đính kèm PDF ký.',
    ]
      .filter(Boolean)
      .join('\n')
  }, [campaignName, yeuCauShortId, areaLabel, campaignStatus, message, attachPdf, signatureMode])

  const selectedNames = useMemo(() => {
    const map = new Map((mailRecipients || []).map((r) => [r.userId, r.fullName]))
    return [...selectedIds].map((id) => map.get(id)).filter(Boolean)
  }, [mailRecipients, selectedIds])

  if (!open) return null

  const step1Ok = checklistItems.every((x) => x.ok)
  const primaryDisabled =
    (step === 1 && !step1Ok) || (step === 3 && sending) || (step === 2 && !subject.trim())

  async function handlePrimary() {
    if (step === 1) {
      setStep(2)
      return
    }
    if (step === 2) {
      setSendResult(null)
      setStep(3)
      return
    }
    try {
      const body = {
        recipientUserIds: [...selectedIds],
        subject: subject.trim(),
        customMessage: message.trim(),
        signatureMode,
        includeSignedPdf: attachPdf,
        sendTestToSelf: false,
        sendCopyToSelf: sendCopy,
        saveAuditLog: saveAudit,
        signaturePngBase64: signaturePng || null,
      }
      const res = await onSend(body)
      const ok = res && (res.status === 'SENT' || res.status === 'PARTIAL_FAILED')
      const msg = `Gửi chính thức hoàn tất. Thành công: <strong>${res.successCount}</strong> · Lỗi: <strong>${res.failedCount}</strong> · Trạng thái batch: <strong>${res.status}</strong>`
      setSendResult({ ok, message: msg })
    } catch (e) {
      setSendResult({ ok: false, message: String(e?.message || 'Gửi thất bại') })
    }
  }

  async function handleSendTest() {
    try {
      const body = {
        recipientUserIds: [],
        subject: subject.trim(),
        customMessage: message.trim(),
        signatureMode,
        includeSignedPdf: attachPdf,
        sendTestToSelf: true,
        sendCopyToSelf: false,
        saveAuditLog: saveAudit,
        signaturePngBase64: signaturePng || null,
      }
      const res = await onSend(body)
      const ok = res && (res.status === 'SENT' || res.status === 'PARTIAL_FAILED')
      const msg = `Gửi thử hoàn tất. Thành công: <strong>${res.successCount}</strong> · Lỗi: <strong>${res.failedCount}</strong>`
      setSendResult({ ok, message: msg })
    } catch (e) {
      setSendResult({ ok: false, message: String(e?.message || 'Gửi thử thất bại') })
    }
  }

  return (
    <>
      <div className="acdv2-modal-backdrop show" role="presentation">
        <div className="acdv2-modal" role="dialog" aria-modal="true">
          <h3>Chiến dịch đã được mở - Gửi thông báo</h3>
          <p className="acdv2-modal-subtitle">
            Quy trình 3 bước giúp mở chiến dịch an toàn, soạn email ngắn gọn và gửi đúng nhóm người nhận nội bộ.
          </p>
          <div className="acdv2-steps">
            <span className={`acdv2-step ${step === 1 ? 'active' : ''} ${step > 1 ? 'done' : ''}`}>
              <span className="acdv2-step-num">1</span>
              <span>Xác nhận mở chiến dịch</span>
            </span>
            <span className={`acdv2-step ${step === 2 ? 'active' : ''} ${step > 2 ? 'done' : ''}`}>
              <span className="acdv2-step-num">2</span>
              <span>Soạn email & chọn người nhận</span>
            </span>
            <span className={`acdv2-step ${step === 3 ? 'active' : ''}`}>
              <span className="acdv2-step-num">3</span>
              <span>Xem trước & gửi</span>
            </span>
          </div>

          {step === 1 ? (
            <OpenWizardStepOne
              campaignName={campaignName}
              requestCode={yeuCauShortId}
              areaLabel={areaLabel}
              checklistItems={checklistItems}
            />
          ) : null}
          {step === 2 ? (
            <OpenWizardStepTwo
              search={search}
              onSearchChange={setSearch}
              nearOnly={nearOnly}
              onToggleNear={() => setNearOnly((v) => !v)}
              quickFilter={quickFilter}
              onQuickFilterChange={onQuickFilterChange}
              onClearRecipients={() => setSelectedIds(new Set())}
              recipientRows={recipientRows}
              selectedIds={selectedIds}
              onToggleRecipient={toggleRecipient}
              subject={subject}
              onSubjectChange={setSubject}
              message={message}
              onMessageChange={setMessage}
              signatureMode={signatureMode}
              onSignatureModeChange={setSignatureMode}
              attachPdf={attachPdf}
              onAttachPdfChange={setAttachPdf}
              sendCopy={sendCopy}
              onSendCopyChange={setSendCopy}
              saveAudit={saveAudit}
              onSaveAuditChange={setSaveAudit}
              sendTestFirst={sendTestFirst}
              onSendTestFirstChange={setSendTestFirst}
              pdfSnapshotLabel={attachPdf ? `Sẵn sàng tạo (${signatureMode})` : 'Không đính kèm'}
              onOpenSignature={() => setSigOpen(true)}
            />
          ) : null}
          {step === 3 ? (
            <OpenWizardStepThree
              previewText={previewText}
              recipientCount={selectedIds.size}
              sendCopy={sendCopy}
              subject={subject}
              attachPdf={attachPdf}
              signatureMode={signatureMode}
              pdfLabel={attachPdf ? 'Sẽ tạo khi gửi' : 'Không đính kèm'}
              recipientNames={selectedNames}
              sendResult={sendResult}
            />
          ) : null}

          <div className="acdv2-footer">
            <div className="acdv2-footer-left">
              <button type="button" className="acdv2-btn acdv2-btn-light" onClick={onClose}>
                Đóng
              </button>
              <button type="button" className="acdv2-btn acdv2-btn-ghost" onClick={onClose}>
                Mở chiến dịch không gửi mail
              </button>
            </div>
            <div className="acdv2-footer-right">
              <button
                type="button"
                className="acdv2-btn acdv2-btn-light"
                style={{ display: step === 1 ? 'none' : 'inline-flex' }}
                onClick={() => setStep((s) => Math.max(1, s - 1))}
              >
                Quay lại
              </button>
              {step === 3 ? (
                <button type="button" className="acdv2-btn acdv2-btn-amber" onClick={handleSendTest} disabled={sending}>
                  Gửi thử cho tôi
                </button>
              ) : null}
              <button
                type="button"
                className="acdv2-btn acdv2-btn-primary"
                onClick={handlePrimary}
                disabled={primaryDisabled}
              >
                {step === 1
                  ? String(campaignStatus || '').toUpperCase() === 'FUNDRAISING_OPEN'
                    ? 'Tiếp tục'
                    : 'Mở chiến dịch và tiếp tục'
                  : step === 2
                    ? 'Tiếp tục xem trước'
                    : 'Gửi thông báo ngay'}
              </button>
            </div>
          </div>
        </div>
      </div>

      <CampaignSignatureModal
        open={sigOpen}
        onClose={() => setSigOpen(false)}
        onApply={(dataUrl) => setSignaturePng(dataUrl)}
      />
    </>
  )
}
