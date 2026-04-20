import PropTypes from 'prop-types'
import { useEffect, useMemo, useState } from 'react'
import { getReliefRequestStatusMeta } from '../../common/constants/reliefRequestStatus'
import { normalizeRequestStatus, severityLabel, statusLabel } from '../utils/requestHistoryMapper'

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080').replace(/\/+$/, '')
const IMAGE_EXTENSIONS = ['png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp', 'svg']
const OFFICE_EXTENSIONS = ['doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx']

function safe(value) {
  return value === undefined || value === null || value === '' ? '—' : value
}

function formatDate(value) {
  if (!value) return '—'
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return '—'
  return parsed.toLocaleString('vi-VN')
}

function resolveSenderType(value) {
  return String(value || '').toLowerCase() === 'organization' ? 'Tổ chức' : 'Cá nhân'
}

function resolveDisplayLevel(value) {
  const map = { public: 'Công khai yêu cầu', limited: 'Giới hạn thông tin nhạy cảm', private: 'Riêng tư' }
  return map[String(value || '').toLowerCase()] || '—'
}

function displayFileLabel(value) {
  const raw = String(value || '').trim()
  if (!raw) return ''
  const normalized = raw.split('?')[0].split('#')[0]
  const parts = normalized.split('/')
  return parts[parts.length - 1] || raw
}

function getExtension(value = '') {
  const source = String(value || '')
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

function resolveEvidenceUrl(fileUrl = '') {
  const candidates = buildEvidenceUrlCandidates(fileUrl)
  return candidates[0] || ''
}

function isLikelyBackendApiPath(path = '') {
  return /^\/?api(\/|$)/i.test(String(path || '').trim())
}

function getPreviewKind(ext = '') {
  if (IMAGE_EXTENSIONS.includes(ext)) return 'image'
  if (ext === 'pdf') return 'pdf'
  if (OFFICE_EXTENSIONS.includes(ext)) return 'office'
  if (['txt', 'csv', 'json'].includes(ext)) return 'text'
  return 'unsupported'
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

function buildGoogleViewerUrl(url = '') {
  if (!/^https?:\/\//i.test(url)) return ''
  return `https://docs.google.com/gview?url=${encodeURIComponent(url)}&embedded=true`
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

export default function RequestDetailContent({ detail, onSupplement, onOpenCampaign }) {
  const needs = Array.isArray(detail.needs) ? detail.needs : []
  const images = detail.evidence?.imageNames || []
  const docs = detail.evidence?.docNames || []
  const normalizedStatus = normalizeRequestStatus(detail.status)
  const statusMeta = getReliefRequestStatusMeta(normalizedStatus)
  const [activePreviewIndex, setActivePreviewIndex] = useState(-1)
  const [imageScale, setImageScale] = useState(1)
  const [imageRotation, setImageRotation] = useState(0)
  const [evidenceUrlIndexMap, setEvidenceUrlIndexMap] = useState({})
  const [evidenceLoadFailedMap, setEvidenceLoadFailedMap] = useState({})

  const evidenceRows = useMemo(() => {
    const imageRows = images.map((fileUrl, index) => ({
      id: `image-${index}`,
      fileUrl: String(fileUrl || ''),
      sourceGroup: 'Ảnh',
    }))
    const docRows = docs.map((fileUrl, index) => ({
      id: `doc-${index}`,
      fileUrl: String(fileUrl || ''),
      sourceGroup: 'Tài liệu',
    }))
    return [...imageRows, ...docRows].map((item) => {
      const fileName = displayFileLabel(item.fileUrl)
      const ext = getExtension(item.fileUrl)
      const previewKind = getPreviewKind(ext)
      const urlCandidates = buildEvidenceUrlCandidates(item.fileUrl)
      const resolvedUrl = urlCandidates[0] || resolveEvidenceUrl(item.fileUrl)
      return {
        ...item,
        fileName,
        ext,
        previewKind,
        urlCandidates,
        resolvedUrl,
        canOpen: urlCandidates.length > 0,
        canPreview: Boolean(resolvedUrl) && previewKind !== 'unsupported',
      }
    })
  }, [docs, images])
  const activePreview = activePreviewIndex >= 0 ? evidenceRows[activePreviewIndex] : null
  const hasMultipleEvidence = evidenceRows.length > 1

  useEffect(() => {
    setEvidenceUrlIndexMap({})
    setEvidenceLoadFailedMap({})
    setActivePreviewIndex(-1)
  }, [detail.id, detail.evidence])

  useEffect(() => {
    setImageScale(1)
    setImageRotation(0)
  }, [activePreviewIndex])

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
    if (!candidate?.canPreview || isCurrentEvidenceUrlApi(candidate, index)) return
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
    if (!activePreview) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') closePreview()
      else if (event.key === 'ArrowRight') gotoNextPreview()
      else if (event.key === 'ArrowLeft') gotoPrevPreview()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [activePreview, evidenceRows.length])

  return (
    <section className="rd-layout rd-grid-layout">
      <div className="rd-main-column">
        <div className="rd-review-block rd-card">
          <h3>Mô tả tình huống</h3>
          <p className="rd-detail-description">{safe(detail.description)}</p>
        </div>

        <div className="rd-review-block rd-card">
          <h3>Nhu cầu cứu trợ</h3>
          {needs.length ? needs.map((need) => {
            const qty = need.kind === 'CASH'
              ? `${Number(need.amount || 0).toLocaleString('vi-VN')} VNĐ`
              : `${need.qty || need.amount || 0} ${need.unit || ''}`
            return (
              <div className="rd-review-line" key={`${need.id || need.name}-${qty}`}>
                <span>{need.kind || 'N/A'} · {need.name || 'Hạng mục'}</span>
                <strong>{qty}</strong>
              </div>
            )
          }) : <div className="rd-notice">Chưa có hạng mục nhu cầu.</div>}
        </div>

        <div className="rd-review-block rd-card">
          <h3>Minh chứng</h3>
          <div className="rd-review-line"><span>Ảnh</span><strong>{images.length || 0}</strong></div>
          <div className="rd-review-line"><span>Tài liệu</span><strong>{docs.length || 0}</strong></div>
          <div className="rd-review-line"><span>Ghi chú</span><strong>{safe(detail.evidence?.note)}</strong></div>
          {evidenceRows.length ? (
            <div className="rd-evidence-list">
              {evidenceRows.map((row, index) => (
                <div key={row.id} className="rd-evidence-item">
                  <div className="rd-evidence-head">
                    <button
                      type="button"
                      className={`rd-evidence-thumb-btn ${row.canPreview ? '' : 'is-disabled'}`.trim()}
                      onClick={() => openPreview(index)}
                      disabled={!row.canPreview || isCurrentEvidenceUrlApi(row, index)}
                    >
                      {row.previewKind === 'image' ? (
                        isEvidenceLoadFailed(row, index) ? (
                          <span className="rd-evidence-thumb-icon" aria-hidden>
                            <i className="fa-solid fa-image" />
                          </span>
                        ) : (
                          <img
                            className="rd-evidence-thumb-image"
                            src={getCurrentEvidenceUrl(row, index)}
                            alt={row.fileName || 'thumbnail'}
                            loading="lazy"
                            onError={() => handleEvidenceLoadError(row, index)}
                          />
                        )
                      ) : (
                        <span className="rd-evidence-thumb-icon" aria-hidden>
                          <i className={getFileIconClass(row.previewKind, row.ext)} />
                        </span>
                      )}
                    </button>
                    <div className="rd-evidence-head-text">
                      <strong>{row.fileName || 'Tệp đính kèm'}</strong>
                      <div className="rd-small-note">
                        Nhóm: {row.sourceGroup} · Xem trước: {previewKindLabel(row.previewKind)}
                      </div>
                    </div>
                  </div>
                  <div className="rd-inline rd-evidence-actions">
                    <a
                      href={getCurrentEvidenceUrl(row, index) || '#'}
                      target="_blank"
                      rel="noreferrer"
                      className="rd-btn rd-btn-light"
                      download={row.fileName || undefined}
                      onClick={(event) => {
                        if (!row.canOpen) event.preventDefault()
                      }}
                    >
                      <i className="fa-solid fa-download" /> Tải xuống
                    </a>
                    {row.canPreview ? (
                      <button
                        type="button"
                        className="rd-btn rd-btn-light"
                        disabled={isCurrentEvidenceUrlApi(row, index)}
                        onClick={() => openPreview(index)}
                      >
                        <i className="fa-regular fa-eye" /> Xem trước
                      </button>
                    ) : null}
                    {row.ext === 'zip' ? (
                      <a
                        href={getCurrentEvidenceUrl(row, index) || '#'}
                        target="_blank"
                        rel="noreferrer"
                        className="rd-btn rd-btn-light"
                        onClick={(event) => {
                          if (!row.canOpen) event.preventDefault()
                        }}
                      >
                        <i className="fa-solid fa-box-open" /> Mở ZIP
                      </a>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rd-notice">Không có tệp minh chứng đính kèm.</div>
          )}
        </div>

        {detail.adminRequest ? (
          <div className="rd-review-block rd-card">
            <h3>Yêu cầu từ hệ thống</h3>
            <div className="rd-notice">{detail.adminRequest}</div>
          </div>
        ) : null}
      </div>

      <div className="rd-side-column">
        <div className="rd-review-block rd-card">
          <h3>Trạng thái & Mức độ</h3>
          <div className="rd-review-line"><span>Tiêu đề</span><strong>{safe(detail.title)}</strong></div>
          <div className="rd-review-line"><span>Trạng thái</span><strong>{statusLabel(detail.status)}</strong></div>
          <div className="rd-review-line"><span>Mức độ</span><strong>{severityLabel(detail.severity)}</strong></div>
          <div className="rd-review-line"><span>Mã YC</span><strong>{safe(detail.code)}</strong></div>
          <div className="rd-review-line"><span>Cập nhật</span><strong>{formatDate(detail.updatedAt || detail.createdAt)}</strong></div>
          <div className="rd-inline">
            <span className={`rd-badge urgency ${String(detail.severity || '').toLowerCase()}`}>{severityLabel(detail.severity)}</span>
            <span className={`rd-badge status ${statusMeta.badgeClass}`}>{statusLabel(normalizedStatus)}</span>
          </div>
        </div>

        <div className="rd-review-block rd-card">
          <h3>Người liên hệ</h3>
          <div className="rd-review-line"><span>Loại người gửi</span><strong>{resolveSenderType(detail.senderType)}</strong></div>
          <div className="rd-review-line"><span>Họ tên</span><strong>{safe(detail.contactName)}</strong></div>
          <div className="rd-review-line"><span>SĐT</span><strong>{safe(detail.contactPhone)}</strong></div>
          <div className="rd-review-line"><span>Email</span><strong>{safe(detail.contactEmail)}</strong></div>
          <div className="rd-review-line"><span>Mức công khai</span><strong>{resolveDisplayLevel(detail.displayLevel)}</strong></div>
        </div>

        <div className="rd-actions">
          {normalizedStatus === 'NEED_MORE_INFO' ? (
            <button className="rd-btn rd-btn-light" type="button" onClick={onSupplement}>
              <i className="fa-solid fa-pen" /> Bổ sung thông tin
            </button>
          ) : null}
          {detail.campaignId ? (
            <button className="rd-btn rd-btn-light" type="button" onClick={onOpenCampaign}>
              <i className="fa-solid fa-link" /> Xem chiến dịch liên kết
            </button>
          ) : null}
        </div>
      </div>
      {activePreview ? (
        <div className="rd-evidence-preview-backdrop" onClick={closePreview}>
          <div className="rd-evidence-preview-modal" onClick={(event) => event.stopPropagation()}>
            <div className="rd-evidence-preview-toolbar">
              <div>
                <h3 className="rd-evidence-preview-title">{activePreview.fileName || activePreview.fileUrl}</h3>
                <div className="rd-small-note">
                  Tệp {activePreviewIndex + 1}/{evidenceRows.length} · {previewKindLabel(activePreview.previewKind)}
                </div>
              </div>
              <div className="rd-inline rd-evidence-preview-actions">
                {activePreview.previewKind === 'image' ? (
                  <>
                    <button type="button" className="rd-btn rd-btn-light" onClick={() => setImageScale((v) => clamp(v + 0.2, 0.4, 4))}>
                      <i className="fa-solid fa-magnifying-glass-plus" /> Phóng to
                    </button>
                    <button type="button" className="rd-btn rd-btn-light" onClick={() => setImageScale((v) => clamp(v - 0.2, 0.4, 4))}>
                      <i className="fa-solid fa-magnifying-glass-minus" /> Thu nhỏ
                    </button>
                    <button type="button" className="rd-btn rd-btn-light" onClick={() => setImageRotation((v) => v + 90)}>
                      <i className="fa-solid fa-rotate-right" /> Xoay
                    </button>
                  </>
                ) : null}
                {hasMultipleEvidence ? (
                  <>
                    <button type="button" className="rd-btn rd-btn-light" onClick={gotoPrevPreview}>
                      <i className="fa-solid fa-arrow-left" /> Prev
                    </button>
                    <button type="button" className="rd-btn rd-btn-light" onClick={gotoNextPreview}>
                      Next <i className="fa-solid fa-arrow-right" />
                    </button>
                  </>
                ) : null}
                <a
                  href={getCurrentEvidenceUrl(activePreview, activePreviewIndex) || '#'}
                  target="_blank"
                  rel="noreferrer"
                  className="rd-btn rd-btn-light"
                  download={activePreview.fileName || undefined}
                >
                  <i className="fa-solid fa-download" /> Tải xuống
                </a>
                <button type="button" className="rd-btn rd-btn-light" onClick={closePreview}>
                  <i className="fa-solid fa-xmark" /> Đóng
                </button>
              </div>
            </div>

            {activePreview.previewKind === 'image' ? (
              <div className="rd-evidence-preview-image-wrap">
                {isCurrentEvidenceUrlApi(activePreview, activePreviewIndex) ? (
                  <div className="rd-evidence-preview-unsupported">
                    <i className="fa-solid fa-circle-info" />
                    <p>Liên kết hiện tại không phải đường dẫn media hợp lệ nên không thể xem trước.</p>
                  </div>
                ) : isEvidenceLoadFailed(activePreview, activePreviewIndex) ? (
                  <div className="rd-evidence-preview-unsupported">
                    <i className="fa-solid fa-triangle-exclamation" />
                    <p>Không tải được ảnh từ máy chủ. Bạn có thể dùng nút tải xuống để kiểm tra tệp.</p>
                  </div>
                ) : (
                  <img
                    className="rd-evidence-preview-image"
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
                title={activePreview.fileName || 'Xem nhanh tài liệu'}
                className="rd-evidence-preview-frame"
                src={getCurrentEvidenceUrl(activePreview, activePreviewIndex)}
              />
            ) : null}

            {activePreview.previewKind === 'office' ? (
              buildGoogleViewerUrl(getCurrentEvidenceUrl(activePreview, activePreviewIndex)) ? (
                <iframe
                  title={activePreview.fileName || 'Xem tài liệu Office'}
                  className="rd-evidence-preview-frame"
                  src={buildGoogleViewerUrl(getCurrentEvidenceUrl(activePreview, activePreviewIndex))}
                />
              ) : (
                <div className="rd-evidence-preview-unsupported">
                  <i className="fa-solid fa-circle-info" />
                  <p>Không thể nhúng xem trước Office trong môi trường này. Vui lòng tải xuống để xem.</p>
                </div>
              )
            ) : null}

            {activePreview.previewKind === 'unsupported' ? (
              <div className="rd-evidence-preview-unsupported">
                <i className="fa-solid fa-circle-info" />
                <p>Định dạng tệp chưa hỗ trợ xem trước trực tiếp. Bạn có thể tải xuống để xem.</p>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </section>
  )
}

RequestDetailContent.propTypes = {
  detail: PropTypes.object.isRequired,
  onSupplement: PropTypes.func.isRequired,
  onOpenCampaign: PropTypes.func.isRequired,
}

