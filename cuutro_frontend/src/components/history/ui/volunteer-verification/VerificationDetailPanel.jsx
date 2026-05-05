import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import PropTypes from 'prop-types'

import { formatNeedValueLine, needKindCode } from '../../../../features/volunteer-verification/utils/needDisplay'
import { resolveApiMediaUrl } from '../../../../features/common/utils/resolveApiMediaUrl'

const CHECKS = {
  contactedRequester: ['Đã liên hệ người gửi', 'Xác nhận người liên hệ có thật và còn cần hỗ trợ.'],
  contactedAuthority: ['Đã liên hệ địa phương', 'Có đầu mối phường/xã/thôn hoặc đơn vị đáng tin cậy.'],
  locationVerified: ['Đã xác minh vị trí', 'Địa chỉ/GPS khớp với tình huống.'],
  evidenceEnough: ['Minh chứng đủ dùng', 'Ảnh/tài liệu đủ để Admin ra quyết định.'],
  needsQuantified: ['Nhu cầu định lượng', 'Có số lượng/giá trị/đơn vị rõ ràng.'],
  duplicateChecked: ['Đã kiểm tra trùng', 'Không trùng hoặc đã ghi rõ quan hệ với hồ sơ cũ.'],
  safetyChecked: ['Đánh giá an toàn', 'Volunteer/đội tác nghiệp không gặp rủi ro quá mức.'],
}

function initialCheckState() {
  return Object.fromEntries(Object.keys(CHECKS).map((k) => [k, false]))
}

/** Đồng bộ checkbox từ API chi tiết (sau Lưu nháp / Gửi báo cáo). */
function checkStateFromVolunteerChecklist(volunteerChecklist) {
  const base = initialCheckState()
  if (!Array.isArray(volunteerChecklist)) return base
  volunteerChecklist.forEach((item) => {
    const code = item?.code
    if (code && Object.prototype.hasOwnProperty.call(base, code)) {
      base[code] = item.done === true
    }
  })
  return base
}

function buildVolunteerVerificationPayload(verifyNote, recommendation, check) {
  return {
    verifyNote,
    recommendation,
    checklist: Object.keys(CHECKS).map((code) => ({ code, done: Boolean(check[code]) })),
  }
}

function sourceTypeLabel(type) {
  return { SELF: 'Cá nhân', REPRESENTATIVE: 'Đại diện', ORGANIZATION: 'Tổ chức', individual: 'Cá nhân' }[type] || (type || 'Cá nhân')
}

function getFileKind(name, mime) {
  const ext = String(name || '').toLowerCase()
  const type = String(mime || '').toLowerCase()
  if (type.includes('pdf') || ext.endsWith('.pdf')) return ['pdf', 'fa-file-pdf']
  if (type.includes('video') || ext.endsWith('.mp4')) return ['video', 'fa-file-video']
  if (
    type.includes('image') ||
    ext.endsWith('.jpg') ||
    ext.endsWith('.jpeg') ||
    ext.endsWith('.png') ||
    ext.endsWith('.webp') ||
    ext.endsWith('.gif')
  ) {
    return ['image', 'fa-file-image']
  }
  return ['doc', 'fa-file-lines']
}

function resolveMediaUrl(path) {
  return resolveApiMediaUrl(path)
}

function truncateMiddleFilename(name, maxChars = 36) {
  const s = String(name || '')
  if (s.length <= maxChars) return s
  const dot = s.lastIndexOf('.')
  const ext = dot > 0 ? s.slice(dot) : ''
  const base = dot > 0 ? s.slice(0, dot) : s
  const innerMax = maxChars - 3 - ext.length
  if (innerMax < 6) return `${s.slice(0, maxChars - 3)}...`
  const head = Math.ceil(innerMax / 2)
  const tail = Math.floor(innerMax / 2)
  return `${base.slice(0, head)}...${base.slice(-tail)}${ext}`
}

function formatFileSizeBytes(bytes) {
  if (bytes == null || bytes === '') return null
  const b = Number(bytes)
  if (!Number.isFinite(b) || b < 0) return null
  if (b < 1024) return `${b} B`
  const kb = b / 1024
  if (kb < 1024) return `${kb < 10 ? kb.toFixed(1) : Math.round(kb)} KB`
  const mb = kb / 1024
  return `${mb < 10 ? mb.toFixed(1) : Math.round(mb)} MB`
}

function shortMimeLabel(mime, fileName) {
  const m = String(mime || '').toLowerCase()
  if (m.includes('jpeg') || m.includes('jpg')) return 'JPG'
  if (m.includes('png')) return 'PNG'
  if (m.includes('webp')) return 'WEBP'
  if (m.includes('gif')) return 'GIF'
  if (m.includes('pdf')) return 'PDF'
  if (m.includes('mp4') || m.includes('video')) return 'Video'
  const ext = String(fileName || '').split('.').pop()
  if (ext && ext.length <= 5) return ext.toUpperCase()
  return 'FILE'
}

function VerificationEvidenceAttachment({ ev, onOpenLightbox, onRemove }) {
  const [imgErr, setImgErr] = useState(false)
  const url = resolveMediaUrl(ev.fileUrl)
  const fullName = ev.fileName || url.split('/').pop() || 'file'
  const [fileKind, iconClass] = getFileKind(ev.fileName, ev.mimeType)
  const isImage = fileKind === 'image'
  const sizeLabel = formatFileSizeBytes(ev.fileSize)
  const metaParts = [shortMimeLabel(ev.mimeType, ev.fileName)]
  if (sizeLabel) metaParts.push(sizeLabel)
  const metaLine = metaParts.join(' • ')
  const showRemove = typeof onRemove === 'function'

  function handleThumbActivate() {
    if (!url) return
    if (isImage) onOpenLightbox(url)
    else window.open(url, '_blank', 'noopener,noreferrer')
  }

  return (
    <div className={`vvr-evidence-card${showRemove ? ' vvr-evidence-card--can-remove' : ''}`}>
      {showRemove ? (
        <button
          type="button"
          className="vvr-evidence-remove"
          title="Gỡ minh chứng"
          aria-label="Gỡ minh chứng"
          onClick={(e) => {
            e.stopPropagation()
            onRemove(ev)
          }}
        >
          <i className="fa-solid fa-xmark" />
        </button>
      ) : null}
      <button type="button" className="vvr-evidence-thumb-btn" onClick={handleThumbActivate} title={isImage ? 'Xem ảnh lớn' : 'Mở file'}>
        {isImage && !imgErr ? (
          <img src={url} alt="" className="vvr-evidence-thumb-img" onError={() => setImgErr(true)} />
        ) : (
          <span className={`vvr-evidence-thumb-fallback file-${fileKind}`}>
            <i className={`fa-regular ${iconClass}`} />
          </span>
        )}
      </button>
      <div className="vvr-evidence-body">
        <div className="vvr-evidence-name" title={fullName}>
          {truncateMiddleFilename(fullName)}
        </div>
        <div className="vvr-evidence-meta">{metaLine}</div>
      </div>
      <div className="vvr-evidence-toolbar">
        {isImage ? (
          <button
            type="button"
            className="vvr-evidence-tool"
            title="Phóng to"
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              onOpenLightbox(url)
            }}
          >
            <i className="fa-solid fa-expand" />
          </button>
        ) : null}
        <a
          className="vvr-evidence-tool"
          href={url}
          download={fullName}
          target="_blank"
          rel="noreferrer"
          title="Tải xuống"
          onClick={(e) => e.stopPropagation()}
        >
          <i className="fa-solid fa-download" />
        </a>
      </div>
    </div>
  )
}

VerificationEvidenceAttachment.propTypes = {
  ev: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    fileUrl: PropTypes.string,
    fileName: PropTypes.string,
    mimeType: PropTypes.string,
    fileSize: PropTypes.number,
  }).isRequired,
  onOpenLightbox: PropTypes.func.isRequired,
  onRemove: PropTypes.func,
}

function formatDateTimeVi(value) {
  if (!value) return '—'
  const dt = new Date(value)
  if (Number.isNaN(dt.getTime())) return String(value)
  return dt.toLocaleString('vi-VN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const RECOMMENDATION_BADGE = {
  '': { label: 'Chưa kết luận', tone: 'neutral' },
  READY_TO_OPEN: { label: 'Đủ điều kiện mở chiến dịch', tone: 'success' },
  NEED_MORE_INFO: { label: 'Cần bổ sung thông tin', tone: 'warning' },
  DUPLICATE: { label: 'Có khả năng trùng', tone: 'warning' },
  SAFETY_RISK: { label: 'Rủi ro an toàn', tone: 'danger' },
  REJECT: { label: 'Không đạt điều kiện', tone: 'danger' },
}

function recommendationBadgeMeta(code) {
  const key = String(code || '').trim()
  if (RECOMMENDATION_BADGE[key]) return RECOMMENDATION_BADGE[key]
  if (!key) return RECOMMENDATION_BADGE['']
  return { label: key, tone: 'neutral' }
}

function fileDedupeKey(file) {
  return `${file.name}:${file.size}:${file.lastModified}`
}

function mergeUniqueFiles(existing, incoming) {
  const keys = new Set(existing.map(fileDedupeKey))
  const out = [...existing]
  for (const f of incoming) {
    const k = fileDedupeKey(f)
    if (!keys.has(k)) {
      keys.add(k)
      out.push(f)
    }
  }
  return out
}

function filterImageFiles(files) {
  return files.filter((f) => String(f.type || '').startsWith('image/'))
}

function filterDocZoneFiles(files) {
  return files.filter((f) => !String(f.type || '').startsWith('image/'))
}

function PendingUploadFileCard({ file, onRemove }) {
  const [preview, setPreview] = useState(null)

  useEffect(() => {
    if (!file?.type?.startsWith('image/')) {
      setPreview(null)
      return undefined
    }
    const url = URL.createObjectURL(file)
    setPreview(url)
    return () => URL.revokeObjectURL(url)
  }, [file])

  const fullName = file.name || 'file'
  const sizeLabel = formatFileSizeBytes(file.size)
  const [fileKind, iconClass] = getFileKind(file.name, file.type)
  const metaParts = [shortMimeLabel(file.type, file.name)]
  if (sizeLabel) metaParts.push(sizeLabel)

  return (
    <div className="vvr-pending-file-card">
      <button
        type="button"
        className="vvr-pending-file-remove"
        title="Xóa khỏi danh sách"
        aria-label="Xóa khỏi danh sách"
        onClick={(e) => {
          e.stopPropagation()
          onRemove()
        }}
      >
        <i className="fa-solid fa-xmark" />
      </button>
      <div className="vvr-pending-file-thumb" aria-hidden>
        {preview ? (
          <img src={preview} alt="" className="vvr-pending-file-thumb-img" />
        ) : (
          <span className={`vvr-pending-file-thumb-fallback file-${fileKind}`}>
            <i className={`fa-regular ${iconClass}`} />
          </span>
        )}
      </div>
      <div className="vvr-pending-file-body">
        <div className="vvr-pending-file-name" title={fullName}>
          {truncateMiddleFilename(fullName)}
        </div>
        <div className="vvr-pending-file-meta">{metaParts.join(' • ')}</div>
      </div>
    </div>
  )
}

PendingUploadFileCard.propTypes = {
  file: PropTypes.shape({
    name: PropTypes.string,
    type: PropTypes.string,
    size: PropTypes.number,
    lastModified: PropTypes.number,
  }).isRequired,
  onRemove: PropTypes.func.isRequired,
}

export default function VerificationDetailPanel({
  detail,
  onSaveDraft,
  onSubmit,
  busy,
  onRemoveEvidence,
  sideToolbar,
  onUploadEvidence,
  uploadEvidenceBusy,
  uploadEvidenceError,
}) {
  const [verifyNote, setVerifyNote] = useState(detail?.verifyNote || '')
  const [recommendation, setRecommendation] = useState(detail?.recommendation || '')
  const [check, setCheck] = useState(initialCheckState)
  const [lightboxUrl, setLightboxUrl] = useState(null)
  const [evidenceView, setEvidenceView] = useState('grid')
  const imageUploadRef = useRef(null)
  const docUploadRef = useRef(null)
  const [pendingImageFiles, setPendingImageFiles] = useState([])
  const [pendingDocFiles, setPendingDocFiles] = useState([])
  const [imageDropActive, setImageDropActive] = useState(false)
  const [docDropActive, setDocDropActive] = useState(false)
  const [submitSuccessOpen, setSubmitSuccessOpen] = useState(false)
  const imageDragDepth = useRef(0)
  const docDragDepth = useRef(0)

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- đồng bộ form khi đổi request hoặc snapshot server
    setVerifyNote(detail?.verifyNote || '')
    setRecommendation(detail?.recommendation || '')
  }, [detail?.requestId, detail?.verifyNote, detail?.recommendation])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate checklist từ result_json (Lưu nháp / Gửi báo cáo)
    if (!detail?.requestId) return
    setCheck(checkStateFromVolunteerChecklist(detail?.volunteerChecklist))
  }, [detail?.requestId, detail?.volunteerChecklist])

  useEffect(() => {
    setPendingImageFiles([])
    setPendingDocFiles([])
  }, [detail?.requestId])

  useEffect(() => {
    if (!lightboxUrl) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape') setLightboxUrl(null)
    }
    window.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [lightboxUrl])

  useEffect(() => {
    if (!submitSuccessOpen) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape') setSubmitSuccessOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [submitSuccessOpen])

  if (!detail) return <article className="vvr-detail-panel">Chọn một yêu cầu để xem chi tiết.</article>

  const doneCount = Object.values(check).filter(Boolean).length
  const checklistProgress = Math.round((doneCount / Object.keys(CHECKS).length) * 100)
  const recBadgeMeta = recommendationBadgeMeta(recommendation)
  const assignedAtValue =
    detail?.assignedAt ||
    detail?.assignedAtTime ||
    detail?.assignmentAt ||
    (Array.isArray(detail?.audit) && detail.audit.length > 0 ? detail.audit[0]?.atTime : '')
  const endDeadlineValue = detail?.dueAt || detail?.deadline || detail?.endAt
  const uploadBlocked = Boolean(busy || uploadEvidenceBusy)
  const verifyStatusUpper = String(detail?.verifyStatus || '').trim().toUpperCase()
  const requestStatusUpper = String(detail?.status || '').trim().toUpperCase()
  const canReverify =
    Boolean(String(detail?.volunteerReportSubmittedAt || '').trim()) &&
    ['NEED_MORE_INFO', 'WAITING_MORE_INFO', 'NEED_MORE', 'WAITING_MORE', 'REVERIFY', 'REVERIFY_REQUESTED'].some((k) =>
      k === verifyStatusUpper || k === requestStatusUpper,
    )
  const reportSubmitted = Boolean(String(detail?.volunteerReportSubmittedAt || '').trim()) && !canReverify
  const evidenceList = Array.isArray(detail?.evidence) ? detail.evidence : []
  const volunteerEvidence = evidenceList.filter((ev) => ev?.uploadedByVolunteer === true)
  const requesterEvidence = evidenceList.filter((ev) => ev?.uploadedByVolunteer !== true)

  function bumpImageDrag(delta) {
    imageDragDepth.current += delta
    if (imageDragDepth.current < 0) imageDragDepth.current = 0
    setImageDropActive(imageDragDepth.current > 0)
  }

  function bumpDocDrag(delta) {
    docDragDepth.current += delta
    if (docDragDepth.current < 0) docDragDepth.current = 0
    setDocDropActive(docDragDepth.current > 0)
  }

  function handleImageDrop(e) {
    e.preventDefault()
    e.stopPropagation()
    imageDragDepth.current = 0
    setImageDropActive(false)
    const raw = Array.from(e.dataTransfer?.files || [])
    setPendingImageFiles((prev) => mergeUniqueFiles(prev, filterImageFiles(raw)))
  }

  function handleDocDrop(e) {
    e.preventDefault()
    e.stopPropagation()
    docDragDepth.current = 0
    setDocDropActive(false)
    const raw = Array.from(e.dataTransfer?.files || [])
    setPendingDocFiles((prev) => mergeUniqueFiles(prev, filterDocZoneFiles(raw)))
  }

  async function submitPending(kind, files, clear) {
    if (!onUploadEvidence || uploadBlocked || files.length === 0) return
    try {
      await onUploadEvidence(kind, files)
      clear()
      if (kind === 'image' && imageUploadRef.current) imageUploadRef.current.value = ''
      if (kind === 'doc' && docUploadRef.current) docUploadRef.current.value = ''
    } catch {
      /* uploadEvidenceError */
    }
  }

  function removePendingImage(index) {
    setPendingImageFiles((prev) => prev.filter((_, i) => i !== index))
  }

  function removePendingDoc(index) {
    setPendingDocFiles((prev) => prev.filter((_, i) => i !== index))
  }

  function openImagePicker() {
    if (!uploadBlocked) imageUploadRef.current?.click()
  }

  function openDocPicker() {
    if (!uploadBlocked) docUploadRef.current?.click()
  }

  function dropzoneKeyActivate(e, open) {
    if (e.key !== 'Enter' && e.key !== ' ') return
    e.preventDefault()
    open()
  }

  async function handleSubmitReport() {
    if (reportSubmitted) return
    const payload = buildVolunteerVerificationPayload(verifyNote, recommendation, check)
    try {
      await onSubmit(payload)
      setSubmitSuccessOpen(true)
    } catch {
      /* lỗi gửi — không hiện popup thành công */
    }
  }

  return (
    <article className="vvr-detail-panel">
      <div className="vvr-detail-grid2">
        <div className="vvr-main-grid">
          <header className="vvr-detail-header">
            <h3>{detail.code} · {detail.title}</h3>
          </header>
          <section className="vvr-overview">
            <h4>Tổng quan yêu cầu</h4>
            <div className="vvr-info-grid">
              <div className="vvr-box"><span><i className="fa-solid fa-user" />Người liên hệ</span><strong>{detail.contactName || '—'}</strong></div>
              <div className="vvr-box"><span><i className="fa-solid fa-phone" />Số điện thoại</span><strong>{detail.contactPhone || '—'}</strong></div>
              <div className="vvr-box"><span><i className="fa-solid fa-envelope" />Email</span><strong>{detail.contactEmail || '—'}</strong></div>
              <div className="vvr-box"><span><i className="fa-solid fa-location-dot" />Địa bàn</span><strong>{detail.addressText || '—'}</strong></div>
              <div className="vvr-box"><span><i className="fa-solid fa-users" />Ảnh hưởng</span><strong>{detail.affectedPeople || 0} người</strong></div>
              <div className="vvr-box"><span><i className="fa-solid fa-user-tag" />Nguồn gửi</span><strong>{sourceTypeLabel(detail.sourceType)}</strong></div>
              <div className="vvr-box"><span><i className="fa-solid fa-user-clock" />Thời gian được giao</span><strong>{formatDateTimeVi(assignedAtValue)}</strong></div>
              <div className="vvr-box"><span><i className="fa-solid fa-hourglass-end" />Thời hạn kết thúc</span><strong>{formatDateTimeVi(endDeadlineValue)}</strong></div>
            </div>
            <div className="vvr-desc"><strong>Mô tả:</strong> {detail.description || '—'}</div>
            {detail.needs?.length ? (
              <div className="vvr-needs-index">
                <h4 className="vvr-needs-index-title">Nhu cầu sơ bộ</h4>
                <p className="vvr-needs-index-hint">
                  Mỗi dòng mở một trang riêng để xem chi tiết nhu cầu / bối cảnh chiến dịch dự kiến — không hiển thị đầy đủ tại đây.
                </p>
                <ul className="vvr-needs-index-list">
                  {detail.needs.map((need, idx) => {
                    const titleName = String(need?.name || '').trim() || '—'
                    const valueLine = formatNeedValueLine(need)
                    const href = `/volunteer/verification/${detail.requestId}/needs/${need.id}`
                    return (
                      <li key={need.id || `need-${idx}`}>
                        <Link to={href} className="vvr-need-link">
                          <span className="vvr-need-link-title">{needKindCode(need.kind)} · {titleName}</span>
                          <span className="vvr-need-link-meta">
                            {valueLine || 'Xem chi tiết'}
                            <i className="fa-solid fa-chevron-right" aria-hidden />
                          </span>
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              </div>
            ) : (
              <div className="vvr-needs-index">
                <h4 className="vvr-needs-index-title">Nhu cầu sơ bộ</h4>
                <p className="vvr-needs-index-hint">Chưa có dữ liệu nhu cầu.</p>
              </div>
            )}
            {evidenceList.length ? (
              <div className="vvr-evidence-block">
                <div className="vvr-evidence-head">
                  <h4 className="vvr-evidence-title">Minh chứng đính kèm</h4>
                  <div className="vvr-evidence-view-toggle" role="group" aria-label="Kiểu hiển thị minh chứng">
                    <button
                      type="button"
                      className={`vvr-evidence-view-btn${evidenceView === 'grid' ? ' is-active' : ''}`}
                      aria-pressed={evidenceView === 'grid'}
                      onClick={() => setEvidenceView('grid')}
                      title="Hiển thị dạng lưới"
                    >
                      <i className="fa-solid fa-grip" aria-hidden />
                      Lưới
                    </button>
                    <button
                      type="button"
                      className={`vvr-evidence-view-btn${evidenceView === 'list' ? ' is-active' : ''}`}
                      aria-pressed={evidenceView === 'list'}
                      onClick={() => setEvidenceView('list')}
                      title="Hiển thị dạng danh sách"
                    >
                      <i className="fa-solid fa-list" aria-hidden />
                      Danh sách
                    </button>
                  </div>
                </div>
                <div className="vvr-evidence-groups">
                  {requesterEvidence.length ? (
                    <section className="vvr-evidence-group" aria-label="Minh chứng từ người gửi">
                      <div className="vvr-evidence-group-head">
                        <span className="vvr-evidence-group-title">
                          <i className="fa-solid fa-user" aria-hidden /> Từ người gửi yêu cầu
                        </span>
                        <span className="vvr-evidence-group-count">{requesterEvidence.length}</span>
                      </div>
                      <div className={`vvr-evidence-list${evidenceView === 'grid' ? ' vvr-evidence-list--grid' : ''}`}>
                        {requesterEvidence.map((ev) => (
                          <VerificationEvidenceAttachment
                            key={ev.id || ev.fileUrl}
                            ev={ev}
                            onOpenLightbox={setLightboxUrl}
                            onRemove={onRemoveEvidence}
                          />
                        ))}
                      </div>
                    </section>
                  ) : null}

                  {volunteerEvidence.length ? (
                    <section className="vvr-evidence-group" aria-label="Minh chứng volunteer bổ sung">
                      <div className="vvr-evidence-group-head">
                        <span className="vvr-evidence-group-title">
                          <i className="fa-solid fa-camera" aria-hidden /> Volunteer bổ sung
                        </span>
                        <span className="vvr-evidence-group-count">{volunteerEvidence.length}</span>
                      </div>
                      <div className={`vvr-evidence-list${evidenceView === 'grid' ? ' vvr-evidence-list--grid' : ''}`}>
                        {volunteerEvidence.map((ev) => (
                          <VerificationEvidenceAttachment
                            key={ev.id || ev.fileUrl}
                            ev={ev}
                            onOpenLightbox={setLightboxUrl}
                            onRemove={onRemoveEvidence}
                          />
                        ))}
                      </div>
                    </section>
                  ) : null}
                </div>
              </div>
            ) : null}
          </section>
          {onUploadEvidence ? (
            <div className="vvr-evidence-upload-wrap">
              <section className="vvr-evidence-upload-panel" aria-label="Tải minh chứng bổ sung">
                <div className="vvr-evidence-upload-head">
                  <h4 className="vvr-evidence-upload-title">Tải minh chứng bổ sung</h4>
                  <p className="vvr-evidence-upload-desc">
                    Ảnh hiện trường hoặc tài liệu/video (PDF, Office, v.v.). Tệp được gắn vào yêu cầu này và hiển thị ở mục minh chứng đính kèm. Tối đa 30MB mỗi tệp.
                  </p>
                </div>
                <div className="vvr-evidence-upload-grid">
                  <div className="vvr-evidence-upload-col">
                    <span className="vvr-evidence-upload-col-label" id="vvr-upload-images-label">
                      Ảnh
                    </span>
                    <input
                      ref={imageUploadRef}
                      id="vvr-vol-upload-images"
                      type="file"
                      accept="image/*"
                      multiple
                      className="vvr-evidence-upload-input-hidden"
                      disabled={uploadBlocked}
                      aria-labelledby="vvr-upload-images-label"
                      onChange={(e) => {
                        const picked = Array.from(e.target.files || [])
                        setPendingImageFiles((prev) => mergeUniqueFiles(prev, filterImageFiles(picked)))
                        e.target.value = ''
                      }}
                    />
                    <div
                      className={`vvr-evidence-dropzone${imageDropActive ? ' vvr-evidence-dropzone--active' : ''}`}
                      role="button"
                      tabIndex={uploadBlocked ? -1 : 0}
                      aria-labelledby="vvr-upload-images-label"
                      onClick={openImagePicker}
                      onKeyDown={(e) => dropzoneKeyActivate(e, openImagePicker)}
                      onDragEnter={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        bumpImageDrag(1)
                      }}
                      onDragLeave={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        bumpImageDrag(-1)
                      }}
                      onDragOver={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                      }}
                      onDrop={handleImageDrop}
                    >
                      <i className="fa-solid fa-cloud-arrow-up vvr-evidence-dropzone-icon" aria-hidden />
                      <p className="vvr-evidence-dropzone-text">
                        Kéo thả ảnh vào đây hoặc{' '}
                        <span className="vvr-evidence-dropzone-link">bấm để chọn file</span>
                      </p>
                    </div>
                    {pendingImageFiles.length ? (
                      <div className="vvr-pending-upload-block">
                        <p className="vvr-pending-upload-caption">Ảnh chờ tải lên ({pendingImageFiles.length})</p>
                        <ul className="vvr-pending-upload-list">
                          {pendingImageFiles.map((file, idx) => (
                            <li key={fileDedupeKey(file)}>
                              <PendingUploadFileCard file={file} onRemove={() => removePendingImage(idx)} />
                            </li>
                          ))}
                        </ul>
                        <button
                          type="button"
                          className="vvr-btn primary vvr-pending-upload-submit"
                          disabled={uploadBlocked}
                          onClick={(e) => {
                            e.stopPropagation()
                            submitPending('image', pendingImageFiles, () => setPendingImageFiles([]))
                          }}
                        >
                          <i className="fa-solid fa-upload" aria-hidden />
                          Tải {pendingImageFiles.length} ảnh lên
                        </button>
                      </div>
                    ) : null}
                  </div>
                  <div className="vvr-evidence-upload-col">
                    <span className="vvr-evidence-upload-col-label" id="vvr-upload-docs-label">
                      Tài liệu / video
                    </span>
                    <input
                      ref={docUploadRef}
                      id="vvr-vol-upload-docs"
                      type="file"
                      accept="video/*,.pdf,.doc,.docx,.zip,.rar,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                      multiple
                      className="vvr-evidence-upload-input-hidden"
                      disabled={uploadBlocked}
                      aria-labelledby="vvr-upload-docs-label"
                      onChange={(e) => {
                        const picked = Array.from(e.target.files || [])
                        setPendingDocFiles((prev) => mergeUniqueFiles(prev, filterDocZoneFiles(picked)))
                        e.target.value = ''
                      }}
                    />
                    <div
                      className={`vvr-evidence-dropzone vvr-evidence-dropzone--docs${docDropActive ? ' vvr-evidence-dropzone--active' : ''}`}
                      role="button"
                      tabIndex={uploadBlocked ? -1 : 0}
                      aria-labelledby="vvr-upload-docs-label"
                      onClick={openDocPicker}
                      onKeyDown={(e) => dropzoneKeyActivate(e, openDocPicker)}
                      onDragEnter={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        bumpDocDrag(1)
                      }}
                      onDragLeave={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        bumpDocDrag(-1)
                      }}
                      onDragOver={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                      }}
                      onDrop={handleDocDrop}
                    >
                      <i className="fa-solid fa-file-arrow-up vvr-evidence-dropzone-icon" aria-hidden />
                      <p className="vvr-evidence-dropzone-text">
                        Kéo thả file vào đây hoặc{' '}
                        <span className="vvr-evidence-dropzone-link">bấm để chọn file</span>
                      </p>
                    </div>
                    {pendingDocFiles.length ? (
                      <div className="vvr-pending-upload-block">
                        <p className="vvr-pending-upload-caption">Tệp chờ tải lên ({pendingDocFiles.length})</p>
                        <ul className="vvr-pending-upload-list">
                          {pendingDocFiles.map((file, idx) => (
                            <li key={fileDedupeKey(file)}>
                              <PendingUploadFileCard file={file} onRemove={() => removePendingDoc(idx)} />
                            </li>
                          ))}
                        </ul>
                        <button
                          type="button"
                          className="vvr-btn primary vvr-pending-upload-submit"
                          disabled={uploadBlocked}
                          onClick={(e) => {
                            e.stopPropagation()
                            submitPending('doc', pendingDocFiles, () => setPendingDocFiles([]))
                          }}
                        >
                          <i className="fa-solid fa-upload" aria-hidden />
                          Tải {pendingDocFiles.length} tệp lên
                        </button>
                      </div>
                    ) : null}
                  </div>
                </div>
                {uploadEvidenceError ? (
                  <p className="vvr-state error vvr-evidence-upload-error">{uploadEvidenceError}</p>
                ) : null}
              </section>
            </div>
          ) : null}
        </div>
        <aside className="vvr-side-grid">
          {sideToolbar ? <div className="vvr-side-toolbar">{sideToolbar}</div> : null}
          <section className="vvr-status-mini">
            <span className={`vvr-rec-badge vvr-rec-badge--${recBadgeMeta.tone}`}>{recBadgeMeta.label}</span>
            <div
              className="vvr-score"
              style={{ '--sc': `${checklistProgress}%` }}
              role="img"
              aria-label={`Tiến độ checklist ${checklistProgress} phần trăm`}
            >
              <span className="vvr-score-hole" aria-hidden />
              <span className="vvr-score-value">{checklistProgress}%</span>
            </div>
          </section>
          <section className="vvr-checklist">
            <h4>Checklist điều kiện mở chiến dịch</h4>
            <div className="vvr-check-grid">
              {Object.entries(CHECKS).map(([key, [title, help]]) => (
                <label key={key} className={`vvr-check-item ${check[key] ? 'done' : ''}${reportSubmitted ? ' vvr-check-item--locked' : ''}`}>
                  <input
                    type="checkbox"
                    checked={Boolean(check[key])}
                    disabled={reportSubmitted || busy}
                    onChange={(e) => setCheck((prev) => ({ ...prev, [key]: e.target.checked }))}
                  />
                  <div>
                    <strong>{title}</strong>
                    <div className="vvr-sub">{help}</div>
                  </div>
                </label>
              ))}
            </div>
          </section>
          <div className="vvr-update-panel-wrap">
            {reportSubmitted ? (
              <p className="vvr-submit-readonly-note" role="status">
                <i className="fa-solid fa-lock" aria-hidden /> Đã gửi báo cáo Admin
                {detail.volunteerReportSubmittedAt ? ` · ${formatDateTimeVi(detail.volunteerReportSubmittedAt)}` : ''}. Không
                thể chỉnh sửa hoặc gửi lại — chờ Admin xử lý.
              </p>
            ) : canReverify ? (
              <p className="vvr-submit-readonly-note" role="status">
                <i className="fa-solid fa-rotate-right" aria-hidden /> Admin yêu cầu bổ sung thông tin. Bạn có thể cập nhật và gửi lại báo cáo.
              </p>
            ) : null}
            <section className="vvr-update-panel">
              <div className="vvr-update-panel-head">
                <h4>Cập nhật xác minh</h4>
              </div>
              <div className="vvr-field">
                <label htmlFor="vvr-verify-note">Ghi chú xác minh</label>
                <textarea
                  id="vvr-verify-note"
                  value={verifyNote}
                  onChange={(e) => setVerifyNote(e.target.value)}
                  placeholder="Ghi chú hiện trường..."
                  disabled={reportSubmitted || busy}
                />
              </div>
              <div className="vvr-field">
                <label htmlFor="vvr-recommendation">Đề xuất gửi Admin</label>
                <select
                  id="vvr-recommendation"
                  value={recommendation}
                  onChange={(e) => setRecommendation(e.target.value)}
                  disabled={reportSubmitted || busy}
                >
                  <option value="">Chưa kết luận</option>
                  <option value="READY_TO_OPEN">Đủ điều kiện mở chiến dịch</option>
                  <option value="NEED_MORE_INFO">Cần bổ sung thông tin</option>
                  <option value="DUPLICATE">Có khả năng trùng</option>
                  <option value="SAFETY_RISK">Rủi ro an toàn</option>
                  <option value="REJECT">Không đạt điều kiện</option>
                </select>
              </div>
            </section>
            <div className="vvr-submit-row vvr-submit-row--main">
              <button
                type="button"
                className="vvr-btn"
                disabled={busy || reportSubmitted}
                onClick={() => onSaveDraft(buildVolunteerVerificationPayload(verifyNote, recommendation, check))}
              >
                Lưu nháp
              </button>
              <button
                type="button"
                className="vvr-btn primary"
                disabled={busy || reportSubmitted}
                title={reportSubmitted ? 'Đã gửi báo cáo' : undefined}
                onClick={() => void handleSubmitReport()}
              >
                {reportSubmitted ? 'Đã gửi báo cáo Admin' : canReverify ? 'Gửi lại báo cáo Admin' : 'Gửi báo cáo Admin'}
              </button>
            </div>
          </div>
        </aside>
      </div>
      {lightboxUrl ? (
        <div
          className="vvr-lightbox"
          role="dialog"
          aria-modal="true"
          aria-label="Xem ảnh"
          onClick={() => setLightboxUrl(null)}
        >
          <button type="button" className="vvr-lightbox-close" aria-label="Đóng" onClick={() => setLightboxUrl(null)}>
            <i className="fa-solid fa-xmark" />
          </button>
          <div className="vvr-lightbox-frame" role="presentation" onClick={(e) => e.stopPropagation()}>
            <img src={lightboxUrl} alt="" className="vvr-lightbox-img" />
          </div>
        </div>
      ) : null}
      {submitSuccessOpen ? (
        <div
          className="vvr-modal-backdrop"
          role="presentation"
          onClick={() => setSubmitSuccessOpen(false)}
        >
          <div
            className="vvr-success-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="vvr-submit-success-title"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="vvr-success-modal-icon" aria-hidden>
              <i className="fa-solid fa-circle-check" />
            </div>
            <h3 id="vvr-submit-success-title" className="vvr-success-modal-title">
              Đã gửi báo cáo thành công
            </h3>
            <p className="vvr-success-modal-body">
              {detail?.code ? (
                <>
                  Báo cáo xác minh cho yêu cầu{' '}
                  <strong className="vvr-success-modal-code">{detail.code}</strong> đã được gửi tới Admin. Hệ thống sẽ cập
                  nhật trạng thái trong giây lát.
                </>
              ) : (
                <>Báo cáo xác minh đã được gửi tới Admin. Hệ thống sẽ cập nhật trạng thái trong giây lát.</>
              )}
            </p>
            <div className="vvr-success-modal-actions">
              <Link
                to="/volunteer/dashboard?tab=verify"
                className="vvr-btn primary"
                onClick={() => setSubmitSuccessOpen(false)}
              >
                Quay lại danh sách
              </Link>
              <button type="button" className="vvr-btn light" onClick={() => setSubmitSuccessOpen(false)}>
                Xem chi tiết
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </article>
  )
}

VerificationDetailPanel.propTypes = {
  detail: PropTypes.shape({
    code: PropTypes.string,
    title: PropTypes.string,
    needs: PropTypes.array,
    evidence: PropTypes.array,
    volunteerChecklist: PropTypes.arrayOf(
      PropTypes.shape({
        code: PropTypes.string,
        done: PropTypes.bool,
      }),
    ),
    volunteerReportSubmittedAt: PropTypes.string,
  }),
  onSaveDraft: PropTypes.func.isRequired,
  onSubmit: PropTypes.func.isRequired,
  busy: PropTypes.bool,
  onRemoveEvidence: PropTypes.func,
  sideToolbar: PropTypes.node,
  onUploadEvidence: PropTypes.func,
  uploadEvidenceBusy: PropTypes.bool,
  uploadEvidenceError: PropTypes.string,
}

VerificationDetailPanel.defaultProps = {
  detail: null,
  busy: false,
  onRemoveEvidence: undefined,
  sideToolbar: null,
  onUploadEvidence: undefined,
  uploadEvidenceBusy: false,
  uploadEvidenceError: '',
}

