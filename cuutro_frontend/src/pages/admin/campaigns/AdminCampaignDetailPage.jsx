import { useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'

import AdminCampaignOpenSuccessModal from '../../../features/admin/campaigns/components/campaign-open/AdminCampaignOpenSuccessModal'
import useAdminCampaignManage from '../../../features/admin/campaigns/hooks/useAdminCampaignManage'
import {
  formatMoneyVnd,
  resolveMediaUrl,
} from '../../../features/admin/campaigns/utils/adminCampaignFormat'
import { STATUS_LABELS } from '../../../features/campaign-list/data/campaignListData'

import '../../../features/admin/campaigns/styles/adminCampaignShell.css'

function statusBadgeClass(code) {
  const mod = String(code || '')
    .toUpperCase()
    .replace(/_/g, '-')
    .toLowerCase()
  if (mod === 'ready') return 'badge ready'
  if (mod === 'fundraising-open') return 'badge open'
  return 'badge closed'
}

export default function AdminCampaignDetailPage() {
  const { campaignId } = useParams()
  const navigate = useNavigate()
  const [successOpen, setSuccessOpen] = useState(false)
  const [sendMailAfterOpen, setSendMailAfterOpen] = useState(true)

  const {
    loading,
    error,
    detail,
    form,
    setForm,
    save,
    saving,
    saveError,
    openCampaign,
    opening,
    openError,
    uploadCover,
    uploadingCover,
    uploadCoverError,
    clearCover,
    clearingCover,
    clearCoverError,
    linkStagingPoint,
    linkingStagingPoint,
    linkStagingPointError,
    unlinkStagingPoint,
    unlinkingStagingPoint,
    unlinkStagingPointError,
    checklist,
    status,
  } = useAdminCampaignManage(campaignId)

  const campaign = detail?.campaign
  const yeu = detail?.yeuCau
  const needs = detail?.priorityNeeds || []
  const team = detail?.team || []
  const stagingPointOptions = detail?.stagingPointOptions || []
  const stagingPoints = detail?.stagingPoints || []

  const statusLabel = STATUS_LABELS[status] || status || '—'

  const targetMoney = useMemo(() => formatMoneyVnd(campaign?.targetAmount), [campaign?.targetAmount])

  const priorityGroup = campaign?.categoryLabel || 'Người dân bị ảnh hưởng thiên tai'
  const supportScope = `${campaign?.areaLabel || '—'} và vùng lân cận`

  const campaignCodeDisplay = useMemo(() => {
    const slug = (campaign?.publicSlug || '').trim()
    if (slug) return slug
    return yeu?.shortId || String(campaignId || '').slice(0, 8)
  }, [campaign?.publicSlug, yeu?.shortId, campaignId])

  const isOpen = String(status || '').toUpperCase() === 'FUNDRAISING_OPEN'
  const coverInputRef = useRef(null)
  const [stagingSelectId, setStagingSelectId] = useState('')
  const [clientErrors, setClientErrors] = useState([])
  const [clientErrorBanner, setClientErrorBanner] = useState('')
  const [fieldErrors, setFieldErrors] = useState({})
  const [attemptedSave, setAttemptedSave] = useState(false)

  function pushClientErrors(title, items) {
    const list = (items || []).filter(Boolean)
    setClientErrors(list)
    setClientErrorBanner(title || '')
    requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: 'smooth' }))
  }

  function setFieldErr(name, message) {
    setFieldErrors((prev) => ({ ...prev, [name]: message }))
  }

  function clearFieldErr(name) {
    setFieldErrors((prev) => {
      if (!prev[name]) return prev
      const next = { ...prev }
      delete next[name]
      return next
    })
  }

  function validateBeforeSave() {
    const errs = []
    const nextFieldErrors = {}
    const name = String(form?.name || '').trim()
    if (!name) {
      errs.push('Vui lòng nhập tên chiến dịch.')
      nextFieldErrors.name = 'Bắt buộc'
    }

    const start = String(form?.fundraisingStartLocal || '').trim()
    const end = String(form?.fundraisingEndLocal || '').trim()
    if (!start || !end) {
      errs.push('Vui lòng chọn đầy đủ thời gian bắt đầu và kết thúc.')
      if (!start) nextFieldErrors.fundraisingStartLocal = 'Bắt buộc'
      if (!end) nextFieldErrors.fundraisingEndLocal = 'Bắt buộc'
    } else {
      const s = new Date(start)
      const e = new Date(end)
      if (Number.isNaN(s.getTime()) || Number.isNaN(e.getTime())) {
        errs.push('Thời gian không hợp lệ.')
        nextFieldErrors.fundraisingStartLocal = 'Không hợp lệ'
        nextFieldErrors.fundraisingEndLocal = 'Không hợp lệ'
      } else if (e <= s) {
        errs.push('Thời gian kết thúc phải sau thời gian bắt đầu.')
        nextFieldErrors.fundraisingEndLocal = 'Phải sau thời gian bắt đầu'
      }
    }

    const slug = String(form?.publicSlug || '').trim()
    if (slug && !/^[a-z0-9-]+$/i.test(slug)) {
      errs.push('Slug chỉ nên gồm chữ/số và dấu gạch ngang (-).')
      nextFieldErrors.publicSlug = 'Sai định dạng'
    }
    if (slug && slug.length > 120) {
      errs.push('Slug quá dài (tối đa 120 ký tự).')
      nextFieldErrors.publicSlug = 'Quá dài'
    }

    const desc = String(form?.description || '')
    if (desc.length > 2000) {
      errs.push('Mô tả quá dài (tối đa 2000 ký tự).')
      nextFieldErrors.description = 'Quá dài'
    }
    setFieldErrors(nextFieldErrors)
    return errs
  }

  async function handleSave() {
    setClientErrors([])
    setClientErrorBanner('')
    setAttemptedSave(true)
    const errs = validateBeforeSave()
    if (errs.length) {
      pushClientErrors('Không thể lưu do thiếu/không hợp lệ dữ liệu.', errs)
      return
    }
    try {
      await save()
    } catch {
      /* saveError */
    }
  }

  async function handleOpenClick() {
    setClientErrors([])
    setClientErrorBanner('')
    if (!checklist?.allOk) {
      const errs = []
      if (!checklist?.hasName) errs.push('Chưa có tên chiến dịch.')
      if (!checklist?.hasValidSchedule) errs.push('Chưa có thời gian hợp lệ.')
      if (!checklist?.hasNeeds) errs.push('Chưa có ít nhất 1 nhu cầu.')
      if (!checklist?.hasTeam) errs.push('Chưa có đầu mối phụ trách.')
      if (!checklist?.hasOperationPoints) errs.push('Chưa có điểm tập kết.')
      if (!checklist?.isReadyStatus) errs.push('Chiến dịch không ở trạng thái Chờ mở (READY).')
      pushClientErrors('Chưa thể mở chiến dịch. Vui lòng hoàn thiện các điều kiện sau:', errs)
      return
    }
    try {
      await openCampaign()
      setSuccessOpen(true)
    } catch {
      /* openError */
    }
  }

  async function handlePickCover(e) {
    const f = e.target.files?.[0]
    if (!f) return
    try {
      await uploadCover(f)
    } finally {
      if (coverInputRef.current) coverInputRef.current.value = ''
    }
  }

  async function handleClearCover() {
    await clearCover()
  }

  async function handleLinkStagingPoint() {
    if (!stagingSelectId) return
    await linkStagingPoint(stagingSelectId)
    setStagingSelectId('')
  }

  async function handleUnlinkStagingPoint(id) {
    await unlinkStagingPoint(id)
  }

  function handleSuccessContinue() {
    setSuccessOpen(false)
    if (sendMailAfterOpen) {
      navigate(`/admin/campaigns/${campaignId}/open-mail`)
    }
  }

  return (
    <div className="admin-campaign-shell">
      <div className="page">
        <header className="topbar">
          <div>
            <div className="eyebrow">Quản trị chiến dịch</div>
            <h1>{loading ? 'Đang tải…' : campaign?.name || 'Chi tiết chiến dịch'}</h1>
          </div>
          <div className="actions">
            <Link to="/admin/campaigns" className="btn btn-light">
              Quay lại
            </Link>
            <button type="button" className="btn btn-primary-solid" onClick={handleSave} disabled={saving}>
              Lưu thay đổi
            </button>
          </div>
        </header>

        {error ? <div className="banner-error">{error}</div> : null}
        {saveError ? <div className="banner-error">{saveError}</div> : null}
        {openError ? <div className="banner-error">{openError}</div> : null}
        {uploadCoverError ? <div className="banner-error">{uploadCoverError}</div> : null}
        {clearCoverError ? <div className="banner-error">{clearCoverError}</div> : null}
        {linkStagingPointError ? <div className="banner-error">{linkStagingPointError}</div> : null}
        {unlinkStagingPointError ? <div className="banner-error">{unlinkStagingPointError}</div> : null}
        {clientErrors.length ? (
          <div className="panel notice error" style={{ maxWidth: 1120, margin: '0 auto 12px' }}>
            <strong>{clientErrorBanner || 'Có lỗi dữ liệu.'}</strong>
            <ul style={{ margin: '10px 0 0', paddingLeft: 18 }}>
              {clientErrors.map((e) => (
                <li key={e} style={{ margin: '6px 0' }}>
                  {e}
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {!loading && !error ? (
          <section className="layout">
            <div className="stack">
              <div className="panel">
                <h2>Tổng quan chiến dịch</h2>
                <div className="meta-grid">
                  <div className="meta-item">
                    <span>Mã chiến dịch</span>
                    <strong>{campaignCodeDisplay}</strong>
                  </div>
                  <div className="meta-item">
                    <span>Trạng thái</span>
                    <strong>
                      <span className={statusBadgeClass(status)}>{statusLabel}</span>
                    </strong>
                  </div>
                  <div className="meta-item">
                    <span>Địa bàn</span>
                    <strong>{campaign?.areaLabel || '—'}</strong>
                  </div>
                  <div className="meta-item">
                    <span>Yêu cầu gốc</span>
                    <strong>{yeu?.shortId || '—'}</strong>
                  </div>
                  <div className="meta-item">
                    <span>Mục tiêu tổng</span>
                    <strong>{targetMoney}</strong>
                  </div>
                  <div className="meta-item">
                    <span>Người yêu cầu</span>
                    <strong>{team[0]?.fullName || 'Chưa phân công'}</strong>
                  </div>
                  <div className="meta-item wide">
                    <span>Liên hệ nội bộ</span>
                    <strong>{yeu?.contactLine || 'Chưa có đầu mối liên hệ'}</strong>
                  </div>
                </div>

                <div className="field-grid">
                  <div className="field">
                    <label>Tên chiến dịch</label>
                    <input
                      className={attemptedSave && fieldErrors.name ? 'is-error' : ''}
                      value={form.name}
                      onChange={(e) => {
                        const v = e.target.value
                        setForm((f) => ({ ...f, name: v }))
                        if (attemptedSave && String(v || '').trim()) clearFieldErr('name')
                      }}
                    />
                    {attemptedSave && fieldErrors.name ? <div className="field-error">{fieldErrors.name}</div> : null}
                  </div>
                  <div className="field">
                    <label>Slug</label>
                    <input
                      className={attemptedSave && fieldErrors.publicSlug ? 'is-error' : ''}
                      value={form.publicSlug}
                      onChange={(e) => {
                        const v = e.target.value
                        setForm((f) => ({ ...f, publicSlug: v }))
                        if (attemptedSave) {
                          if (!v) clearFieldErr('publicSlug')
                          else if (/^[a-z0-9-]+$/i.test(String(v)) && String(v).length <= 120) clearFieldErr('publicSlug')
                          else setFieldErr('publicSlug', fieldErrors.publicSlug || 'Sai định dạng')
                        }
                      }}
                    />
                    {attemptedSave && fieldErrors.publicSlug ? <div className="field-error">{fieldErrors.publicSlug}</div> : null}
                  </div>
                  <div className="field">
                    <label>Địa chỉ</label>
                    <input value={campaign?.areaLabel || ''} readOnly />
                  </div>
                  <div className="field">
                    <label>Danh mục</label>
                    <input value={campaign?.categoryLabel || ''} readOnly />
                  </div>
                  <div className="field">
                    <label>Bắt đầu</label>
                    <input
                      type="datetime-local"
                      className={attemptedSave && fieldErrors.fundraisingStartLocal ? 'is-error' : ''}
                      value={form.fundraisingStartLocal}
                      onChange={(e) => {
                        const v = e.target.value
                        setForm((f) => ({ ...f, fundraisingStartLocal: v }))
                        if (attemptedSave && v) clearFieldErr('fundraisingStartLocal')
                      }}
                    />
                    {attemptedSave && fieldErrors.fundraisingStartLocal ? (
                      <div className="field-error">{fieldErrors.fundraisingStartLocal}</div>
                    ) : null}
                  </div>
                  <div className="field">
                    <label>Kết thúc</label>
                    <input
                      type="datetime-local"
                      className={attemptedSave && fieldErrors.fundraisingEndLocal ? 'is-error' : ''}
                      value={form.fundraisingEndLocal}
                      onChange={(e) => {
                        const v = e.target.value
                        setForm((f) => ({ ...f, fundraisingEndLocal: v }))
                        if (attemptedSave && v) clearFieldErr('fundraisingEndLocal')
                      }}
                    />
                    {attemptedSave && fieldErrors.fundraisingEndLocal ? (
                      <div className="field-error">{fieldErrors.fundraisingEndLocal}</div>
                    ) : null}
                  </div>
                  <div className="field" style={{ gridColumn: '1 / -1' }}>
                    <label>Mô tả ngắn</label>
                    <textarea
                      rows={3}
                      className={attemptedSave && fieldErrors.description ? 'is-error' : ''}
                      value={form.description}
                      onChange={(e) => {
                        const v = e.target.value
                        setForm((f) => ({ ...f, description: v }))
                        if (attemptedSave && String(v || '').length <= 2000) clearFieldErr('description')
                      }}
                    />
                    {attemptedSave && fieldErrors.description ? (
                      <div className="field-error">{fieldErrors.description}</div>
                    ) : null}
                  </div>
                </div>

                <div className="cover-upload-box">
                  <div className="cover-upload-grid">
                    <img
                      className="cover-preview"
                      src={resolveMediaUrl(campaign?.coverImageUrl) || undefined}
                      alt="Ảnh chiến dịch"
                    />
                    <div>
                      <div className="field">
                        <label>Ảnh chiến dịch (hiển thị ở danh sách chiến dịch)</label>
                        <div className="cover-upload-actions">
                          <input
                            ref={coverInputRef}
                            type="file"
                            accept="image/*"
                            disabled={uploadingCover || clearingCover}
                            onChange={handlePickCover}
                          />
                          <button
                            type="button"
                            className="btn btn-light btn-sm"
                            disabled={clearingCover || uploadingCover}
                            onClick={handleClearCover}
                          >
                            Xóa ảnh
                          </button>
                        </div>
                      </div>
                      <div className="cover-note">
                        Khuyến nghị ảnh ngang tỷ lệ 16:9, dung lượng nhỏ hơn 3MB để hiển thị nhanh.
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="panel">
                <h2>Mục tiêu & hạng mục ưu tiên</h2>
                <div className="list">
                  {needs.length ? (
                    needs.map((n) => (
                      <div key={n.id} className="item">
                        <strong>{n.name}</strong>
                        <div className="small">
                          Yêu cầu:{' '}
                          {n.kind === 'CASH'
                            ? formatMoneyVnd(n.requiredAmount)
                            : `${Number(n.requiredQty || 0).toLocaleString('vi-VN')} ${n.unit || ''}`}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="small">Chưa có hạng mục nhu cầu chính.</div>
                  )}
                </div>
                <div className="meta-grid" style={{ marginTop: 12 }}>
                  <div className="meta-item">
                    <span>Nhóm ưu tiên hỗ trợ</span>
                    <strong>{priorityGroup}</strong>
                  </div>
                  <div className="meta-item">
                    <span>Phạm vi hỗ trợ</span>
                    <strong>{supportScope}</strong>
                  </div>
                  <div className="meta-item wide">
                    <span>Điểm tập kết</span>
                    <strong>
                      {campaign?.stagingPointCount ?? stagingPoints.length ?? 0} điểm tập kết
                    </strong>
                    <div className="small" style={{ marginTop: 8 }}>
                      Chọn điểm tập kết để liên kết với chiến dịch (chỉ hiện điểm chưa gắn chiến dịch hoặc đã gắn với chiến dịch này).
                    </div>
                    <div className="field-grid" style={{ marginTop: 10 }}>
                      <div className="field" style={{ gridColumn: '1 / -1' }}>
                        <label>Liên kết điểm tập kết</label>
                        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) auto', gap: 10 }}>
                          <select value={stagingSelectId} onChange={(e) => setStagingSelectId(e.target.value)}>
                            <option value="">— Chọn điểm tập kết —</option>
                            {stagingPointOptions
                              .map((o) => (
                                <option key={o.id} value={o.id} disabled={o.assignedToThisCampaign}>
                                  {o.name} — {o.addressText || '—'}
                                  {o.campaignName ? ` (đang liên kết: ${o.campaignName})` : ''}
                                </option>
                              ))}
                          </select>
                          <button
                            type="button"
                            className="btn btn-primary-solid btn-sm"
                            disabled={
                              !stagingSelectId ||
                              linkingStagingPoint ||
                              unlinkingStagingPoint ||
                              false
                            }
                            onClick={handleLinkStagingPoint}
                          >
                            Liên kết
                          </button>
                        </div>
                      </div>
                    </div>
                    <div className="list" style={{ marginTop: 10 }}>
                      {stagingPoints.length ? (
                        stagingPoints.map((p) => (
                          <div key={p.id} className="item" style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
                            <div>
                              <strong>{p.name}</strong>
                              <div className="small">{p.addressText || '—'}</div>
                            </div>
                            <button
                              type="button"
                              className="btn btn-light btn-sm"
                              disabled={unlinkingStagingPoint || linkingStagingPoint}
                              onClick={() => handleUnlinkStagingPoint(p.id)}
                            >
                              Gỡ
                            </button>
                          </div>
                        ))
                      ) : (
                        <div className="small">Chưa liên kết điểm tập kết.</div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="page-end-actions">
                <button
                  type="button"
                  className="btn btn-primary-solid"
                  onClick={handleOpenClick}
                  disabled={opening || String(status).toUpperCase() !== 'READY'}
                >
                  Mở chiến dịch
                </button>
                <Link className="btn btn-light" to={`/campaigns/${campaignId}`} target="_blank" rel="noreferrer">
                  Xem trang công khai
                </Link>
                {isOpen ? (
                  <Link className="btn btn-amber" to={`/admin/campaigns/${campaignId}/open-mail`}>
                    Gửi email thông báo mở chiến dịch
                  </Link>
                ) : null}
              </div>
            </div>
          </section>
        ) : null}
      </div>

      <AdminCampaignOpenSuccessModal
        open={successOpen}
        campaignName={campaign?.name}
        requestCode={yeu?.shortId}
        sendMailAfterOpen={sendMailAfterOpen}
        onToggleSendMail={() => setSendMailAfterOpen((v) => !v)}
        onClose={() => setSuccessOpen(false)}
        onContinue={handleSuccessContinue}
      />
    </div>
  )
}
