import { useEffect, useMemo, useState } from 'react'
import PropTypes from 'prop-types'

import { authFetch } from '../../../../features/auth/api/authHttp'
import { parseBackendErrorMessage } from '../../../../features/common/utils/apiError'
import { resolveApiMediaUrl } from '../../../../features/common/utils/resolveApiMediaUrl'

function sanitizeDownloadFilename(name) {
  const cleaned = String(name || '')
    .replace(/[/\\?%*:|"<>]/g, '-')
    .replace(/\s+/g, ' ')
    .trim()
  return cleaned || 'tai-xuong'
}

async function downloadUrlAsFile(url, suggestedName) {
  const response = await authFetch(url, { method: 'GET' })
  if (!response.ok) {
    throw new Error(await parseBackendErrorMessage(response))
  }
  const blob = await response.blob()
  const objectUrl = URL.createObjectURL(blob)
  try {
    const a = document.createElement('a')
    a.href = objectUrl
    a.download = sanitizeDownloadFilename(suggestedName)
    a.rel = 'noopener'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
  } finally {
    URL.revokeObjectURL(objectUrl)
  }
}

const ATTACHMENT_LABEL_VI = {
  VOLUNTEER_CCCD_FRONT: 'Ảnh mặt trước CCCD',
  VOLUNTEER_CCCD_BACK: 'Ảnh mặt sau CCCD',
  VOLUNTEER_GPLX: 'Giấy phép lái xe',
  VOLUNTEER_CERT: 'Chứng chỉ / bằng cấp',
  FILE: 'Tệp đính kèm',
}

function attachmentLabelVi(code) {
  const key = String(code || '').trim().toUpperCase()
  return ATTACHMENT_LABEL_VI[key] || (key ? `Loại: ${key.replace(/_/g, ' ')}` : 'Tệp đính kèm')
}

function visibilityLabelVi(isPublic) {
  return isPublic ? 'Công khai' : 'Riêng tư'
}

function isImageAttachment(file) {
  const mime = String(file?.mimeType || '').toLowerCase()
  if (mime.startsWith('image/')) return true
  const name = String(file?.originalName || file?.fileUrl || '')
  return /\.(jpe?g|png|gif|webp|bmp|svg)$/i.test(name)
}

export default function VolunteerFilesCard({ files }) {
  const [preview, setPreview] = useState(null)
  const [downloadingId, setDownloadingId] = useState(null)

  useEffect(() => {
    if (!preview) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape') setPreview(null)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [preview])

  const list = useMemo(() => files || [], [files])

  return (
    <aside className="aid-card aid-col-5">
      <div className="aid-card-header">
        <div>
          <div className="aid-title">Minh chứng hồ sơ</div>
          <div className="aid-sub">
            Ảnh CCCD, giấy phép lái xe và chứng chỉ bạn đã tải lên khi đăng ký.
          </div>
        </div>
      </div>

      {list.map((file) => {
        const resolvedUrl = resolveApiMediaUrl(file.fileUrl)
        const isImage = isImageAttachment(file)
        const title = attachmentLabelVi(file.attachmentType)
        const fileName = file.originalName || file.fileUrl || 'Chưa có tên tệp'

        return (
          <div className="file-card" key={file.id}>
            <div className="file-card-main">
              {isImage ? (
                <button
                  type="button"
                  className="vfc-thumb-btn"
                  onClick={() => setPreview({ url: resolvedUrl, title: fileName })}
                  aria-label={`Xem ảnh: ${fileName}`}
                >
                  <img className="vfc-thumb" src={resolvedUrl} alt="" loading="lazy" />
                </button>
              ) : (
                <div className="vfc-doc-icon" aria-hidden="true">
                  <i className="fa-regular fa-file-lines" />
                </div>
              )}
              <div className="file-card-text">
                <strong>
                  <i className="fa-solid fa-paperclip" aria-hidden="true" /> {title}
                </strong>
                <span>
                  {fileName}
                  {' · '}
                  <span className="vfc-vis">{visibilityLabelVi(Boolean(file.isPublic))}</span>
                </span>
              </div>
            </div>
            <div className="file-card-actions">
              {isImage ? (
                <button
                  type="button"
                  className="btn secondary btn-sm"
                  onClick={() => setPreview({ url: resolvedUrl, title: fileName })}
                >
                  Xem ảnh
                </button>
              ) : (
                <button
                  type="button"
                  className="btn secondary btn-sm"
                  disabled={!resolvedUrl || downloadingId === file.id}
                  onClick={async () => {
                    if (!resolvedUrl) return
                    setDownloadingId(file.id)
                    try {
                      await downloadUrlAsFile(resolvedUrl, fileName)
                    } catch (err) {
                      window.alert(err?.message || 'Không tải được tệp.')
                    } finally {
                      setDownloadingId(null)
                    }
                  }}
                >
                  {downloadingId === file.id ? 'Đang tải…' : 'Tải xuống'}
                </button>
              )}
            </div>
          </div>
        )
      })}

      {!list.length ? <div className="up-empty">Chưa có minh chứng.</div> : null}

      {preview ? (
        <div
          className="vfc-overlay"
          role="presentation"
          onClick={() => setPreview(null)}
        >
          <div
            className="vfc-overlay-dialog"
            role="dialog"
            aria-modal="true"
            aria-label="Xem ảnh minh chứng"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="vfc-overlay-caption">{preview.title}</div>
            <div className="vfc-overlay-inner">
              <img src={preview.url} alt={preview.title} />
            </div>
            <div className="vfc-overlay-bar">
              <button type="button" className="btn secondary btn-sm" onClick={() => setPreview(null)}>
                Đóng
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </aside>
  )
}

VolunteerFilesCard.propTypes = {
  files: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
      attachmentType: PropTypes.string,
      originalName: PropTypes.string,
      fileUrl: PropTypes.string,
      mimeType: PropTypes.string,
      isPublic: PropTypes.bool,
    }),
  ),
}

VolunteerFilesCard.defaultProps = {
  files: [],
}
