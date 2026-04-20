import PropTypes from 'prop-types'
import { useEffect, useMemo, useState } from 'react'

import { getReliefRequestStatusMeta } from '../../../../common/constants/reliefRequestStatus'
import { formatDateTime, severityMeta } from '../../utils/adminReliefRequestUtils'
import {
  armDupBadgeClass,
  armStatusBadgeClass,
  armUrgencyBadgeClass,
  labelSenderType,
} from '../../utils/adminRequestLabels'

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080').replace(/\/+$/, '')
const IMAGE_EXTENSIONS = ['png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp', 'svg']
const OFFICE_EXTENSIONS = ['doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx']

function formatNeed(need) {
  if (need.kind === 'CASH') {
    return `${Number(need.amount || 0).toLocaleString('vi-VN')} VNĐ`
  }
  return `${need.qty || need.amount || 0} ${need.unit || ''}`.trim()
}

function getExtension(fileName = '', fileUrl = '') {
  const source = String(fileName || fileUrl || '')
  const clean = source.split('?')[0].split('#')[0]
  const lastDot = clean.lastIndexOf('.')
  return lastDot >= 0 ? clean.slice(lastDot + 1).toLowerCase() : ''
}

function encodePathSegment(segment = '') {
  if (!segment) return ''
  try {
    return encodeURIComponent(decodeURIComponent(segment))
  } catch {
    return encodeURIComponent(segment)
  }
}

function encodePath(path = '') {
  const hasLeadingSlash = path.startsWith('/')
  const segments = path.split('/').filter(Boolean).map((part) => encodePathSegment(part))
  return `${hasLeadingSlash ? '/' : ''}${segments.join('/')}`
}

function splitPathAndSuffix(value = '') {
  const raw = String(value || '')
  const idx = raw.search(/[?#]/)
  if (idx < 0) return { path: raw, suffix: '' }
  return { path: raw.slice(0, idx), suffix: raw.slice(idx) }
}

function resolveEvidenceUrl(fileUrl = '') {
  const raw = String(fileUrl || '').trim()
  if (!raw) return ''
  if (/^(https?:)?\/\//i.test(raw) || raw.startsWith('blob:') || raw.startsWith('data:')) {
    return raw
  }

  const { path, suffix } = splitPathAndSuffix(raw)
  const cleanPath = path.trim()
  if (!cleanPath) return ''

  let normalizedPath = cleanPath
  if (!normalizedPath.startsWith('/')) {
    normalizedPath = `/media/${normalizedPath.replace(/^\.?\/*/, '')}`
  }

  return `${API_BASE_URL}${encodePath(normalizedPath)}${suffix}`
}

function buildEvidenceUrlCandidates(fileUrl = '') {
  const raw = String(fileUrl || '').trim()
  if (!raw) return []
  if (/^(https?:)?\/\//i.test(raw) || raw.startsWith('blob:') || raw.startsWith('data:')) {
    return [raw]
  }

  const { path, suffix } = splitPathAndSuffix(raw)
  const cleanPath = path.trim()
  if (!cleanPath) return []

  const encodedAbsPath = encodePath(cleanPath.startsWith('/') ? cleanPath : `/${cleanPath.replace(/^\.?\/*/, '')}`)
  const encodedRelPath = encodedAbsPath.replace(/^\/+/, '')

  const candidates = cleanPath.startsWith('/')
    ? [
      `${API_BASE_URL}${cleanPath}${suffix}`,
      `${API_BASE_URL}${encodedAbsPath}${suffix}`,
      `${cleanPath}${suffix}`,
      `${encodedAbsPath}${suffix}`,
    ]
    : [
      `${API_BASE_URL}/media/${cleanPath}${suffix}`,
      `${API_BASE_URL}/media/${encodedRelPath}${suffix}`,
      `/media/${cleanPath}${suffix}`,
      `/media/${encodedRelPath}${suffix}`,
      `${API_BASE_URL}/${cleanPath}${suffix}`,
      `${API_BASE_URL}/${encodedRelPath}${suffix}`,
      `/${cleanPath}${suffix}`,
      `/${encodedRelPath}${suffix}`,
    ]

  const unique = []
  const seen = new Set()
  ;[...candidates, raw].forEach((url) => {
    const value = String(url || '').trim()
    if (!value || seen.has(value)) return
    seen.add(value)
    unique.push(value)
  })
  return unique
}

function isLikelyBackendApiPath(path = '') {
  return /^\/?api(\/|$)/i.test(String(path || '').trim())
}

function inferKind(ext, mimeType) {
  const mime = String(mimeType || '').toLowerCase()
  if (mime.startsWith('image/') || IMAGE_EXTENSIONS.includes(ext)) return 'Ảnh hiện trường'
  if (mime.includes('pdf') || ext === 'pdf') return 'Giấy xác nhận / PDF'
  if (['doc', 'docx'].includes(ext) || mime.includes('word')) return 'Biên bản / DOCX'
  if (['xls', 'xlsx', 'csv'].includes(ext) || mime.includes('sheet') || mime.includes('csv')) return 'Danh sách hộ dân / Bảng dữ liệu'
  if (['mp4', 'mov', 'avi', 'mkv', 'webm'].includes(ext) || mime.startsWith('video/')) return 'Video'
  if (ext === 'txt' || mime.includes('text/plain')) return 'Tệp văn bản'
  if (ext === 'zip' || mime.includes('zip')) return 'Gói ZIP'
  return 'Tài liệu khác'
}

function formatBytes(bytes) {
  const v = Number(bytes)
  if (!Number.isFinite(v) || v <= 0) return '—'
  if (v < 1024) return `${v} B`
  if (v < 1024 * 1024) return `${(v / 1024).toFixed(1)} KB`
  if (v < 1024 * 1024 * 1024) return `${(v / (1024 * 1024)).toFixed(1)} MB`
  return `${(v / (1024 * 1024 * 1024)).toFixed(2)} GB`
}

function isPreviewable(ext, mimeType) {
  const kind = getPreviewKind(ext, mimeType)
  return kind !== 'unsupported'
}

function getPreviewKind(ext, mimeType) {
  const mime = String(mimeType || '').toLowerCase()
  if (mime.startsWith('image/') || IMAGE_EXTENSIONS.includes(ext)) return 'image'
  if (mime.includes('pdf') || ext === 'pdf') return 'pdf'
  if (mime.startsWith('text/') || ['txt', 'csv', 'json'].includes(ext)) return 'text'
  if (OFFICE_EXTENSIONS.includes(ext) || mime.includes('word') || mime.includes('sheet') || mime.includes('excel')) return 'office'
  return 'unsupported'
}

function buildGoogleViewerUrl(url = '') {
  if (!/^https?:\/\//i.test(url)) return ''
  return `https://docs.google.com/gview?url=${encodeURIComponent(url)}&embedded=true`
}

function getFileIconClass(previewKind, ext) {
  if (previewKind === 'pdf') return 'fa-solid fa-file-pdf'
  if (previewKind === 'office') return 'fa-solid fa-file-word'
  if (ext === 'zip') return 'fa-solid fa-file-zipper'
  if (previewKind === 'text') return 'fa-solid fa-file-lines'
  return 'fa-solid fa-file'
}

function previewKindLabel(kind) {
  if (kind === 'image') return 'Ảnh'
  if (kind === 'pdf') return 'PDF'
  if (kind === 'office') return 'Office'
  if (kind === 'text') return 'Văn bản'
  return 'Không hỗ trợ'
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

export default function AdminReliefRequestDetailMainColumn({ detail }) {
  const st = getReliefRequestStatusMeta(detail?.status)
  const ur = severityMeta(detail?.severity)
  const [activePreviewIndex, setActivePreviewIndex] = useState(-1)
  const [imageScale, setImageScale] = useState(1)
  const [imageRotation, setImageRotation] = useState(0)
  const [evidenceUrlIndexMap, setEvidenceUrlIndexMap] = useState({})
  const [evidenceLoadFailedMap, setEvidenceLoadFailedMap] = useState({})
  const evidenceRows = useMemo(() => {
    return (detail?.evidence || []).map((f) => {
      const urlCandidates = buildEvidenceUrlCandidates(f.fileUrl)
      const resolvedUrl = urlCandidates[0] || resolveEvidenceUrl(f.fileUrl)
      const ext = getExtension(f.fileName, f.fileUrl)
      const previewKind = getPreviewKind(ext, f.mimeType)
      const officeViewerUrl = previewKind === 'office' ? buildGoogleViewerUrl(resolvedUrl) : ''
      return {
        ...f,
        resolvedUrl,
        urlCandidates,
        canOpen: urlCandidates.length > 0,
        ext,
        previewKind,
        officeViewerUrl,
        category: inferKind(ext, f.mimeType),
        canPreview: Boolean(resolvedUrl) && isPreviewable(ext, f.mimeType),
      }
    })
  }, [detail?.evidence])
  const activePreview = activePreviewIndex >= 0 ? evidenceRows[activePreviewIndex] : null
  const hasMultipleEvidence = evidenceRows.length > 1

  useEffect(() => {
    setEvidenceUrlIndexMap({})
    setEvidenceLoadFailedMap({})
  }, [detail?.id, detail?.evidence])

  function evidenceKey(row, index) {
    return String(row?.id || `${row?.fileUrl || row?.fileName || 'evidence'}-${index}`)
  }

  function getCurrentEvidenceUrl(row, index) {
    const candidates = Array.isArray(row?.urlCandidates) ? row.urlCandidates : []
    if (!candidates.length) return row?.resolvedUrl || ''
    const key = evidenceKey(row, index)
    const pointer = evidenceUrlIndexMap[key] ?? 0
    return candidates[pointer] || candidates[0]
  }

  function isCurrentEvidenceUrlApi(row, index) {
    const current = getCurrentEvidenceUrl(row, index)
    if (!current) return false
    try {
      const parsed = new URL(current, API_BASE_URL)
      return isLikelyBackendApiPath(parsed.pathname)
    } catch {
      return isLikelyBackendApiPath(current)
    }
  }

  function moveToNextEvidenceUrl(row, index) {
    const candidates = Array.isArray(row?.urlCandidates) ? row.urlCandidates : []
    if (candidates.length <= 1) return
    const key = evidenceKey(row, index)
    setEvidenceUrlIndexMap((prev) => {
      const pointer = prev[key] ?? 0
      if (pointer >= candidates.length - 1) return prev
      return { ...prev, [key]: pointer + 1 }
    })
    setEvidenceLoadFailedMap((prev) => ({ ...prev, [key]: false }))
  }

  function markEvidenceLoadFailed(row, index) {
    const key = evidenceKey(row, index)
    setEvidenceLoadFailedMap((prev) => ({ ...prev, [key]: true }))
  }

  function handleEvidenceLoadError(row, index) {
    const candidates = Array.isArray(row?.urlCandidates) ? row.urlCandidates : []
    const key = evidenceKey(row, index)
    const pointer = evidenceUrlIndexMap[key] ?? 0
    if (pointer < candidates.length - 1) {
      moveToNextEvidenceUrl(row, index)
      return
    }
    markEvidenceLoadFailed(row, index)
  }

  function isEvidenceLoadFailed(row, index) {
    const key = evidenceKey(row, index)
    return Boolean(evidenceLoadFailedMap[key])
  }

  function openPreview(index) {
    const candidate = evidenceRows[index]
    if (!candidate?.canPreview) return
    setActivePreviewIndex(index)
  }

  function closePreview() {
    setActivePreviewIndex(-1)
  }

  function gotoNextPreview() {
    if (!hasMultipleEvidence) return
    setActivePreviewIndex((prev) => (prev + 1) % evidenceRows.length)
  }

  function gotoPrevPreview() {
    if (!hasMultipleEvidence) return
    setActivePreviewIndex((prev) => (prev - 1 + evidenceRows.length) % evidenceRows.length)
  }

  useEffect(() => {
    setImageScale(1)
    setImageRotation(0)
  }, [activePreviewIndex])

  useEffect(() => {
    if (!activePreview) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        closePreview()
      } else if (event.key === 'ArrowRight') {
        gotoNextPreview()
      } else if (event.key === 'ArrowLeft') {
        gotoPrevPreview()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [activePreview])

  return (
    <div>
      <div className="arm-review-block">
        <div className="arm-section-head">
          <div>
            <h2>{detail?.title || '—'}</h2>
            <div className="arm-small-note">{detail?.code || '—'}</div>
          </div>
          <div className="arm-inline">
            <span className={`arm-badge ${armUrgencyBadgeClass(detail?.severity)}`}>{ur.label}</span>
            <span className={`arm-badge ${armStatusBadgeClass(detail?.status)}`}>{st.label}</span>
            <span className={`arm-badge ${armDupBadgeClass(detail?.duplicateRisk)}`}>
              Trùng: {detail?.duplicateRisk || 'LOW'}
            </span>
          </div>
        </div>
        <div className="arm-grid-3">
          <div className="arm-info-box">
            <span className="arm-info-label">
              <i className="fa-solid fa-user" aria-hidden />
              Người liên hệ
            </span>
            <strong>{detail?.requesterName || '—'}</strong>
          </div>
          <div className="arm-info-box">
            <span className="arm-info-label">
              <i className="fa-solid fa-phone" aria-hidden />
              Số điện thoại
            </span>
            <strong>{detail?.contactPhone || '—'}</strong>
          </div>
          <div className="arm-info-box">
            <span className="arm-info-label">
              <i className="fa-solid fa-envelope" aria-hidden />
              Email
            </span>
            <strong>{detail?.contactEmail || '—'}</strong>
          </div>
          <div className="arm-info-box">
            <span className="arm-info-label">
              <i className="fa-solid fa-location-dot" aria-hidden />
              Địa bàn
            </span>
            <strong>{detail?.addressText || '—'}</strong>
          </div>
          <div className="arm-info-box">
            <span className="arm-info-label">
              <i className="fa-solid fa-users" aria-hidden />
              Ảnh hưởng
            </span>
            <strong>
              {detail?.affectedPeople ?? 0} người
            </strong>
          </div>
          <div className="arm-info-box">
            <span className="arm-info-label">
              <i className="fa-solid fa-user-tag" aria-hidden />
              Nguồn gửi
            </span>
            <strong>{labelSenderType(detail?.senderType)}</strong>
          </div>
        </div>
      </div>

      <div className="arm-review-block">
        <h3>Mô tả tình huống</h3>
        <div className="arm-notice">{detail?.description || '—'}</div>
      </div>

      <div className="arm-review-block">
        <h3>Nhu cầu sơ bộ</h3>
        {(detail?.needs || []).length ? (
          (detail.needs || []).map((n) => (
            <div key={n.id || `${n.kind}-${n.name}`} className="arm-need-item">
              <strong>
                {n.kind} · {n.name}
              </strong>
              <div className="arm-muted">{formatNeed(n)}</div>
              <div className="arm-small-note">{n.note || 'Không có ghi chú'}</div>
            </div>
          ))
        ) : (
          <div className="arm-small-note">Chưa có nhu cầu.</div>
        )}
      </div>

      <div className="arm-review-block">
        <h3>Minh chứng & hồ sơ đính kèm</h3>
        {evidenceRows.length ? (
          evidenceRows.map((f, index) => (
            <div key={f.id || f.fileUrl} className="arm-evidence-item">
              <div className="arm-evidence-head">
                <button
                  type="button"
                  className={`arm-evidence-thumb-btn ${f.canPreview ? '' : 'is-disabled'}`.trim()}
                  onClick={() => openPreview(index)}
                  disabled={!f.canPreview}
                  title={f.canPreview ? 'Bấm để xem trước' : 'Định dạng này chưa hỗ trợ xem trước'}
                >
                  {f.previewKind === 'image' ? (
                    <img
                      className="arm-evidence-thumb-image"
                      src={getCurrentEvidenceUrl(f, index)}
                      alt={f.fileName || 'thumbnail'}
                      loading="lazy"
                      onError={() => handleEvidenceLoadError(f, index)}
                    />
                  ) : (
                    <span className="arm-evidence-thumb-icon" aria-hidden>
                      <i className={getFileIconClass(f.previewKind, f.ext)} />
                    </span>
                  )}
                </button>
                <div className="arm-evidence-head-text">
                  <strong>{f.fileName || f.fileUrl || 'Tệp đính kèm'}</strong>
                  <div className="arm-small-note">Xem trước: {previewKindLabel(f.previewKind)}</div>
                </div>
              </div>
              <div className="arm-evidence-meta-grid">
                <div className="arm-small-note">Loại MIME: {f.mimeType || '—'}</div>
                <div className="arm-small-note">Nhóm tệp: {f.category}</div>
                <div className="arm-small-note">Dung lượng: {formatBytes(f.fileSize)}</div>
                <div className="arm-small-note">Người upload: {f.uploadedBy || '—'}</div>
                <div className="arm-small-note">Thời gian upload: {formatDateTime(f.uploadedAt)}</div>
              </div>
              {!f.canOpen ? <div className="arm-small-note">Không có đường dẫn tải xuống hợp lệ.</div> : null}
              <div className="arm-inline arm-evidence-actions">
                <a
                  href={getCurrentEvidenceUrl(f, index) || '#'}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-light"
                  download={f.fileName || undefined}
                  onClick={(e) => {
                    if (!f.canOpen) {
                      e.preventDefault()
                    }
                  }}
                >
                  Tải xuống
                </a>
                {f.canPreview ? (
                  <button
                    type="button"
                    className="btn btn-light"
                    disabled={isCurrentEvidenceUrlApi(f, index)}
                    onClick={() => openPreview(index)}
                  >
                    <i className="fa-regular fa-eye" aria-hidden /> Xem trước
                  </button>
                ) : null}
                {(f.ext === 'zip' || String(f.mimeType || '').toLowerCase().includes('zip')) ? (
                  <a
                    href={getCurrentEvidenceUrl(f, index) || '#'}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-light"
                    onClick={(e) => {
                      if (!f.canOpen) {
                        e.preventDefault()
                      }
                    }}
                  >
                    Mở ZIP
                  </a>
                ) : null}
              </div>
            </div>
          ))
        ) : (
          <div className="arm-notice">Chưa có minh chứng đính kèm.</div>
        )}
      </div>

      {activePreview ? (
        <div className="arm-evidence-preview-backdrop" onClick={closePreview}>
          <div className="arm-evidence-preview-modal" onClick={(e) => e.stopPropagation()}>
            <div className="arm-evidence-preview-toolbar">
              <div>
                <h3 className="arm-evidence-preview-title">{activePreview.fileName || activePreview.fileUrl}</h3>
                <div className="arm-evidence-preview-sub">
                  Tệp {activePreviewIndex + 1}/{evidenceRows.length} · {previewKindLabel(activePreview.previewKind)}
                </div>
              </div>
              <div className="arm-inline arm-evidence-preview-actions">
                {activePreview.previewKind === 'image' ? (
                  <>
                    <button type="button" className="btn btn-light" onClick={() => setImageScale((v) => clamp(v + 0.2, 0.4, 4))}>
                      <i className="fa-solid fa-magnifying-glass-plus" aria-hidden /> Phóng to
                    </button>
                    <button type="button" className="btn btn-light" onClick={() => setImageScale((v) => clamp(v - 0.2, 0.4, 4))}>
                      <i className="fa-solid fa-magnifying-glass-minus" aria-hidden /> Thu nhỏ
                    </button>
                    <button type="button" className="btn btn-light" onClick={() => setImageRotation((v) => v + 90)}>
                      <i className="fa-solid fa-rotate-right" aria-hidden /> Xoay
                    </button>
                  </>
                ) : null}
                {hasMultipleEvidence ? (
                  <>
                    <button type="button" className="btn btn-light arm-evidence-nav-btn" onClick={gotoPrevPreview}>
                      <i className="fa-solid fa-arrow-left" aria-hidden /> Prev
                    </button>
                    <button type="button" className="btn btn-light arm-evidence-nav-btn" onClick={gotoNextPreview}>
                      Next <i className="fa-solid fa-arrow-right" aria-hidden />
                    </button>
                  </>
                ) : null}
                <a
                  href={getCurrentEvidenceUrl(activePreview, activePreviewIndex) || '#'}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-light"
                  download={activePreview.fileName || undefined}
                >
                  Tải xuống
                </a>
                <button type="button" className="btn btn-light" onClick={closePreview}>
                  <i className="fa-solid fa-xmark" aria-hidden /> Đóng
                </button>
              </div>
            </div>
            {activePreview.previewKind === 'image' ? (
              <div className="arm-evidence-preview-image-wrap">
                {isCurrentEvidenceUrlApi(activePreview, activePreviewIndex) ? (
                  <div className="arm-evidence-preview-unsupported">
                    <i className="fa-solid fa-circle-info" aria-hidden />
                    <p>Liên kết hiện tại đang trỏ vào API backend, không phải tệp media. Cần lưu đúng đường dẫn file để xem trước.</p>
                  </div>
                ) : isEvidenceLoadFailed(activePreview, activePreviewIndex) ? (
                  <div className="arm-evidence-preview-unsupported">
                    <i className="fa-solid fa-triangle-exclamation" aria-hidden />
                    <p>Không tải được ảnh từ máy chủ. Có thể tệp chưa được lưu (upload lỗi/quá dung lượng) hoặc đường dẫn không hợp lệ. Vui lòng kiểm tra lại và thử tải xuống.</p>
                  </div>
                ) : (
                  <img
                    className="arm-evidence-preview-image"
                    src={getCurrentEvidenceUrl(activePreview, activePreviewIndex)}
                    alt={activePreview.fileName || 'evidence'}
                    style={{ transform: `scale(${imageScale}) rotate(${imageRotation}deg)` }}
                    onError={() => handleEvidenceLoadError(activePreview, activePreviewIndex)}
                  />
                )}
              </div>
            ) : null}
            {activePreview.previewKind === 'pdf' || activePreview.previewKind === 'text' ? (
              <iframe
                title={activePreview.fileName || 'Xem nhanh'}
                className="arm-evidence-preview-frame"
                src={getCurrentEvidenceUrl(activePreview, activePreviewIndex)}
              />
            ) : null}
            {activePreview.previewKind === 'office' ? (
              getCurrentEvidenceUrl(activePreview, activePreviewIndex) ? (
                <iframe
                  title={activePreview.fileName || 'Xem tài liệu Office'}
                  className="arm-evidence-preview-frame"
                  src={buildGoogleViewerUrl(getCurrentEvidenceUrl(activePreview, activePreviewIndex))}
                />
              ) : (
                <div className="arm-evidence-preview-unsupported">
                  <i className="fa-solid fa-circle-info" aria-hidden />
                  <p>Không thể nhúng xem trước Office trong môi trường này. Vui lòng tải xuống để mở tệp.</p>
                </div>
              )
            ) : null}
            {activePreview.previewKind === 'unsupported' ? (
              <div className="arm-evidence-preview-unsupported">
                <i className="fa-solid fa-circle-info" aria-hidden />
                <p>Định dạng tệp chưa hỗ trợ xem trước trực tiếp. Bạn có thể tải xuống để xem.</p>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}

      {/* Audit log block removed per UI requirement. */}
    </div>
  )
}

AdminReliefRequestDetailMainColumn.propTypes = {
  detail: PropTypes.object.isRequired,
}
