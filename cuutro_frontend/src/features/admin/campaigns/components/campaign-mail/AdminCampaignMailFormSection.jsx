import { useEffect, useMemo, useState } from 'react'

import { formatCampaignDisplayCode, formatMoneyVnd } from '../../utils/adminCampaignFormat'
import { formatViDateTime, publicCampaignUrl } from '../../utils/campaignUiFormat'

import CampaignMailPreviewModal from './CampaignMailPreviewModal'
import CampaignSignatureModalFull from './CampaignSignatureModalFull'

const PAGE_SIZE = 10

function roleLabel(role) {
  const r = String(role || '').toUpperCase()
  if (r === 'ADMIN') return 'Admin'
  if (r === 'VOLUNTEER') return 'Volunteer'
  if (r === 'USER') return 'Người dùng'
  return role || '—'
}

function recipientGroup(r) {
  const ar = String(r.accountRole || '').toUpperCase()
  if (ar === 'ADMIN') return 'admins'
  if (ar === 'VOLUNTEER') return 'volunteers'
  if (r.assignedToCampaign) return 'campaign'
  if (ar === 'USER') return 'users'
  return 'other'
}

function matchesGroup(filter, r) {
  const g = recipientGroup(r)
  if (filter === 'all') return true
  if (filter === 'admins') return g === 'admins'
  if (filter === 'volunteers') return g === 'volunteers'
  if (filter === 'users') return g === 'users' || g === 'campaign' || g === 'other'
  return true
}

function defaultSelectedIds(rows) {
  const s = new Set()
  rows.forEach((r) => {
    if (r.email && (String(r.accountRole || '').toUpperCase() === 'ADMIN' || r.assignedToCampaign)) {
      s.add(r.userId)
    }
  })
  return s
}

export default function AdminCampaignMailFormSection({
  campaignId,
  campaign,
  yeu,
  needs,
  team,
  recipients,
  defaultSubject,
  defaultIntro,
  canSend,
  onSend,
  sending,
  sendError,
  lastNotification,
  flowStep = 'default',
}) {
  const [groupFilter, setGroupFilter] = useState('all')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [selectedIds, setSelectedIds] = useState(() => new Set())
  const [subject, setSubject] = useState('')
  const [intro, setIntro] = useState('')
  const [attachPdf, setAttachPdf] = useState(true)
  const [sendCopy, setSendCopy] = useState(false)
  const [saveAudit, setSaveAudit] = useState(true)
  const [sig, setSig] = useState(null)
  const [sigModalOpen, setSigModalOpen] = useState(false)
  const [previewOpen, setPreviewOpen] = useState(false)
  const [sendBanner, setSendBanner] = useState(null)

  useEffect(() => {
    setSubject(defaultSubject || '')
    setIntro(defaultIntro || '')
  }, [defaultSubject, defaultIntro])

  useEffect(() => {
    const rows = recipients || []
    setSelectedIds(defaultSelectedIds(rows))
    setPage(1)
  }, [recipients])

  const campaignCode = useMemo(
    () => formatCampaignDisplayCode({
      publicSlug: campaign?.publicSlug,
      campaignId,
      yeuShortId: yeu?.shortId,
    }),
    [campaign?.publicSlug, yeu?.shortId, campaignId]
  )

  const linkHref = publicCampaignUrl(campaignId, campaign?.publicSlug)
  const linkLabel = linkHref

  const startLabel = formatViDateTime(campaign?.fundraisingStartAt)
  const endLabel = formatViDateTime(campaign?.fundraisingEndAt)

  const needLines = needs || []
  const needNames = needLines.map((n) => n.name).filter(Boolean)

  const scopeText = useMemo(() => {
    const cat = campaign?.categoryLabel || 'Người dân bị ảnh hưởng thiên tai'
    const area = campaign?.areaLabel || '—'
    return `Ưu tiên ${cat} tại ${area} và vùng lân cận.`
  }, [campaign?.areaLabel, campaign?.categoryLabel])

  const leadLine = useMemo(() => {
    const t = (team || [])[0]
    if (!t) return yeu?.contactLine || '—'
    const bits = [t.fullName, t.roleName, t.email].filter(Boolean)
    return bits.join(' · ')
  }, [team, yeu?.contactLine])

  const preparedBy = useMemo(() => {
    const t = (team || [])[0]
    if (!t) return 'Quản trị viên'
    return `${t.fullName || '—'} · ${t.roleName || '—'}`
  }, [team])

  const preparedAt = formatViDateTime(new Date().toISOString())

  const filteredRows = useMemo(() => {
    const q = search.trim().toLowerCase()
    return (recipients || [])
      .filter((r) => matchesGroup(groupFilter, r))
      .filter((r) => {
        if (!q) return true
        const hay = `${r.fullName || ''} ${r.email || ''} ${r.accountRole || ''} ${r.addressHint || ''}`.toLowerCase()
        return hay.includes(q)
      })
  }, [recipients, groupFilter, search])

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / PAGE_SIZE))
  const safePage = Math.min(page, totalPages)
  const pageRows = filteredRows.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE)

  useEffect(() => {
    setPage((p) => Math.min(p, totalPages))
  }, [totalPages])

  const selectedCount = selectedIds.size

  const selectedEmails = useMemo(() => {
    const map = new Map((recipients || []).map((r) => [r.userId, r.email]))
    return [...selectedIds].map((id) => map.get(id)).filter(Boolean)
  }, [recipients, selectedIds])

  function toggleId(id) {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function selectAllFiltered() {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      filteredRows.forEach((r) => next.add(r.userId))
      return next
    })
  }

  function clearAllFiltered() {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      filteredRows.forEach((r) => next.delete(r.userId))
      return next
    })
  }

  const signaturePngBase64 = sig?.kind === 'png' ? sig.dataUrl : null

  function buildSendBody({ sendTestToSelf }) {
    return {
      recipientUserIds: sendTestToSelf ? [] : [...selectedIds],
      subject: subject.trim(),
      customMessage: intro.trim(),
      signatureMode: 'VISUAL_QR',
      includeSignedPdf: attachPdf,
      sendTestToSelf,
      sendCopyToSelf: sendCopy,
      saveAuditLog: saveAudit,
      signaturePngBase64,
    }
  }

  async function handleSend({ sendTestToSelf }) {
    setSendBanner(null)
    try {
      const res = await onSend(buildSendBody({ sendTestToSelf }))
      const ok = res && (res.status === 'SENT' || res.status === 'PARTIAL_FAILED')
      setSendBanner({
        ok,
        text: sendTestToSelf
          ? `Gửi thử: thành công ${res.successCount}, lỗi ${res.failedCount}.`
          : `Đã gửi: thành công ${res.successCount}, lỗi ${res.failedCount} (trạng thái ${res.status}).`,
      })
      if (ok && !sendTestToSelf) setPreviewOpen(false)
    } catch (e) {
      setSendBanner({ ok: false, text: String(e?.message || 'Gửi thất bại') })
    }
  }

  const needSummaryItems = needLines.length ? (
    needLines.map((n) => (
      <div key={n.id} className="need-summary-item">
        <strong>{n.name}</strong>
        {n.kind === 'CASH'
          ? `: ${formatMoneyVnd(n.requiredAmount)}`
          : `: ${Number(n.requiredQty || 0).toLocaleString('vi-VN')} ${n.unit || ''}`}
      </div>
    ))
  ) : (
    <div className="sub">Chưa có hạng mục nhu cầu.</div>
  )

  const signaturePreviewInner = (forModal) => {
    if (!sig) {
      return (
        <>
          <div className="sub" style={{ marginBottom: 10 }}>
            Chưa có chữ ký xác nhận.
          </div>
          <div className="sig-preview" />
        </>
      )
    }
    if (sig.kind === 'auto') {
      return (
        <>
          <div className="sig-preview auto">{sig.name}</div>
          <div className="signature-meta">
            <div>
              {sig.name} · {sig.role}
            </div>
          </div>
        </>
      )
    }
    return (
      <>
        <div className="sig-preview">
          <img src={sig.dataUrl} alt="" />
        </div>
        {forModal ? (
          <div className="signature-meta">
            <div>Chữ ký hình ảnh</div>
          </div>
        ) : null}
      </>
    )
  }

  function applySignature(payload) {
    if (payload.mode === 'default') {
      setSig(null)
      return
    }
    if (payload.mode === 'auto') {
      setSig({
        kind: 'auto',
        name: payload.signerName || '',
        role: payload.signerRole || '',
      })
      return
    }
    if (payload.dataUrl) {
      setSig({ kind: 'png', dataUrl: payload.dataUrl })
    }
  }

  return (
    <>
      <div className="stack">
        <div className="panel" id="campaign-mail-form">
        <div className="section-head">
          <div>
            <h2>
              {flowStep === 'post-open' ? '1. ' : ''}Người nhận ({selectedCount})
            </h2>
          </div>
        </div>
        <div className="recipient-controls">
          <select value={groupFilter} onChange={(e) => setGroupFilter(e.target.value)}>
            <option value="all">Tất cả</option>
            <option value="admins">Admin</option>
            <option value="users">Người dùng</option>
            <option value="volunteers">Volunteer</option>
          </select>
          <div className="search-wrap">
            <span className="search-icon" aria-hidden>
              🔍
            </span>
            <input
              placeholder="Tìm theo tên, role, địa chỉ, mail..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="recipient-actions">
            <button type="button" className="btn btn-light btn-sm" onClick={selectAllFiltered}>
              Chọn tất cả
            </button>
            <button type="button" className="btn btn-light btn-sm" onClick={clearAllFiltered}>
              Bỏ chọn
            </button>
          </div>
        </div>

        <div className="recipient-table-wrap">
          <table className="recipient-table">
            <thead>
              <tr>
                <th className="col-check">Chọn</th>
                <th>Tên</th>
                <th>Role</th>
                <th>Địa chỉ</th>
                <th>Mail</th>
              </tr>
            </thead>
            <tbody>
              {pageRows.length ? (
                pageRows.map((r) => (
                  <tr key={r.userId}>
                    <td className="col-check">
                      <input
                        type="checkbox"
                        checked={selectedIds.has(r.userId)}
                        onChange={() => toggleId(r.userId)}
                        disabled={!r.email}
                      />
                    </td>
                    <td className="name">{r.fullName || '—'}</td>
                    <td>{roleLabel(r.accountRole)}</td>
                    <td>{r.addressHint || '—'}</td>
                    <td className="email">{r.email || '—'}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="sub">
                    Không có người nhận phù hợp bộ lọc.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <div className="recipient-pagination">
          <div className="recipient-pagination-info">
            Trang {safePage}/{totalPages} · Hiển thị tối đa {PAGE_SIZE} bản ghi
          </div>
          <div className="recipient-pagination-actions">
            <button
              type="button"
              className="btn btn-light btn-sm"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              Trang trước
            </button>
            <button
              type="button"
              className="btn btn-light btn-sm"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              Trang sau
            </button>
          </div>
        </div>
      </div>

      <div className="panel">
        <div className="section-head">
          <div>
            <h2>
              {flowStep === 'post-open' ? '2. ' : ''}Biểu mẫu chiến dịch gửi qua mail
            </h2>
            {!canSend ? (
              <p className="sub">Mở chiến dịch (trạng thái đang mở) để có thể gửi email thông báo.</p>
            ) : flowStep === 'post-open' ? (
              <p className="sub">
                Bước sau khi admin xác nhận mở chiến dịch: chọn người nhận nội bộ, điền tiêu đề và dòng mô tả, ký xác nhận (nếu cần), rồi
                bấm Gửi để xem trước và gửi mail.
              </p>
            ) : null}
            {lastNotification?.triggeredAt ? (
              <p className="sub">
                Lần gửi gần nhất: {formatViDateTime(lastNotification.triggeredAt)} · {lastNotification.status} ·{' '}
                {lastNotification.successCount}/{lastNotification.recipientCount} thành công
              </p>
            ) : null}
          </div>
        </div>

        {sendError ? <div className="notice error" style={{ marginBottom: 12 }}>{sendError}</div> : null}
        {sendBanner ? (
          <div className={`notice ${sendBanner.ok ? 'success' : 'error'}`} style={{ marginBottom: 12 }}>
            {sendBanner.text}
          </div>
        ) : null}

        <div className="field-grid mail-subject-intro-grid" style={{ marginBottom: 14 }}>
          <div className="field">
            <label>Tiêu đề email</label>
            <input value={subject} onChange={(e) => setSubject(e.target.value)} disabled={!canSend} />
          </div>
          <div className="field">
            <label>Dòng mô tả ngắn</label>
            <textarea className="intro-input" rows={3} value={intro} onChange={(e) => setIntro(e.target.value)} disabled={!canSend} />
          </div>
        </div>

        <div className="field-grid" style={{ marginBottom: 12 }}>
          <label className="helper" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <input type="checkbox" checked={attachPdf} onChange={(e) => setAttachPdf(e.target.checked)} disabled={!canSend} />
            Đính kèm xác minh PDF (token/hash nội bộ)
          </label>
          <label className="helper" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <input type="checkbox" checked={sendCopy} onChange={(e) => setSendCopy(e.target.checked)} disabled={!canSend} />
            Gửi bản sao cho tôi
          </label>
          <label className="helper" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <input type="checkbox" checked={saveAudit} onChange={(e) => setSaveAudit(e.target.checked)} disabled={!canSend} />
            Lưu nhật ký gửi
          </label>
        </div>

        <div className="campaign-table-wrap">
          <table>
            <tbody>
              <tr>
                <th>Tên chiến dịch</th>
                <td>
                  <div className="value-main">{campaign?.name || '—'}</div>
                  <div className="sub">{campaign?.description || '—'}</div>
                </td>
              </tr>
              <tr>
                <th>Mã chiến dịch</th>
                <td>
                  <div className="value-main">{campaignCode}</div>
                  <div className="sub">Mã định danh dùng trong vận hành, sao kê và báo cáo.</div>
                </td>
              </tr>
              <tr>
                <th>Link chiến dịch</th>
                <td>
                  <a className="campaign-link" href={linkHref} target="_blank" rel="noreferrer">
                    {linkLabel}
                  </a>
                  <div className="sub">Dùng để truy cập nhanh trang chiến dịch khi điều phối và đối soát thông tin.</div>
                </td>
              </tr>
              <tr>
                <th>Địa chỉ</th>
                <td>
                  <div className="value-main">{campaign?.areaLabel || '—'}</div>
                  <div className="sub">Theo hồ sơ yêu cầu gốc và điểm vận hành.</div>
                </td>
              </tr>
              <tr>
                <th>Thời gian triển khai</th>
                <td>
                  <div className="value-main">
                    <span>{startLabel}</span> → <span>{endLabel}</span>
                  </div>
                  <div className="sub">Theo lịch gây quỹ đã cấu hình.</div>
                </td>
              </tr>
              <tr>
                <th>Mục tiêu cụ thể</th>
                <td>
                  <div className="need-summary-list">{needSummaryItems}</div>
                  <div className="sub">Tóm tắt nhu cầu tại thời điểm mở chiến dịch.</div>
                </td>
              </tr>
              <tr>
                <th>Phạm vi hỗ trợ</th>
                <td>
                  <div className="value-main">{scopeText}</div>
                </td>
              </tr>
              <tr>
                <th>Người lập biểu mẫu</th>
                <td>
                  <div className="value-main">{preparedBy}</div>
                </td>
              </tr>
              <tr>
                <th>Ngày giờ lập</th>
                <td>
                  <div className="value-main">{preparedAt}</div>
                </td>
              </tr>
              <tr>
                <th>Chữ ký xác nhận</th>
                <td>
                  <div className="sub" style={{ marginBottom: 10 }}>
                    {sig ? 'Đã có chữ ký trên biểu mẫu.' : 'Chưa có chữ ký xác nhận.'}
                  </div>
                  {signaturePreviewInner(false)}
                  <div className="toolbar" style={{ marginTop: 10 }}>
                    <button type="button" className="btn btn-light btn-sm" onClick={() => setSigModalOpen(true)} disabled={!canSend}>
                      Mở khung ký
                    </button>
                    <button type="button" className="btn btn-red btn-sm" onClick={() => setSig(null)} disabled={!canSend || !sig}>
                      Xóa chữ ký
                    </button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div className="toolbar" style={{ marginTop: 14, justifyContent: 'flex-end' }}>
          <button
            type="button"
            className="btn btn-primary-solid"
            disabled={!canSend || sending || !subject.trim()}
            onClick={() => setPreviewOpen(true)}
          >
            Gửi
          </button>
        </div>
      </div>
      </div>

      <CampaignMailPreviewModal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        sending={sending}
        previewRecipientsText={selectedEmails.join(', ')}
        subject={subject}
        intro={intro}
        campaignName={campaign?.name}
        campaignCode={campaignCode}
        campaignLinkHref={linkHref}
        campaignLinkLabel={linkLabel}
        areaLabel={campaign?.areaLabel}
        startLabel={startLabel}
        endLabel={endLabel}
        needSummaryItems={needSummaryItems}
        needsPillsText={needNames.join(', ')}
        scopeText={scopeText}
        leadLine={leadLine}
        signatureBlock={
          <>
            {signaturePreviewInner(true)}
            <div className="signature-meta">
              <div>{sig ? 'Sẽ đính kèm trong luồng gửi (nếu có).' : 'Chưa có chữ ký.'}</div>
            </div>
          </>
        }
        onSendTest={() => handleSend({ sendTestToSelf: true })}
        onSendMail={() => handleSend({ sendTestToSelf: false })}
      />

      <CampaignSignatureModalFull
        open={sigModalOpen}
        onClose={() => setSigModalOpen(false)}
        onApply={applySignature}
        defaultSavedHint="Chưa có chữ ký mặc định được lưu (trình duyệt)."
      />
    </>
  )
}
