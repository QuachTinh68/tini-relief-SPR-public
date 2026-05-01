import { resolveApiMediaUrl } from '../../../../features/common/utils/resolveApiMediaUrl'

function resolveEvidenceUrl(fileUrl) {
  const raw = String(fileUrl || '').trim()
  if (!raw) return ''
  if (/^https?:\/\//i.test(raw)) return raw
  if (raw.startsWith('/media/')) return resolveApiMediaUrl(raw)
  if (raw.startsWith('/')) return resolveApiMediaUrl(raw)
  return resolveApiMediaUrl(`/media/${raw}`)
}

export default function AdminUsersLightbox({ file, onClose }) {
  if (!file) return null
  const mime = String(file.mimeType || '').toLowerCase()
  const isPdf = mime.includes('pdf')
  const isImage = mime.startsWith('image/')
  const sourceUrl = resolveEvidenceUrl(file.fileUrl)
  const downloadName = String(file.originalName || 'evidence-file').trim() || 'evidence-file'
  return (
    <div className="aum-lightbox" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="aum-lightbox-inner" onClick={(event) => event.stopPropagation()}>
        <div className="aum-lightbox-toolbar">
          <strong>{file.originalName || 'Tài liệu minh chứng'}</strong>
          <button type="button" className="aum-btn aum-btn-light aum-btn-sm" onClick={onClose}>
            <i className="fa-solid fa-xmark" /> Đóng
          </button>
        </div>
        <div className="aum-lightbox-preview">
          {isImage ? (
            <img src={sourceUrl} alt={file.originalName || 'Tài liệu minh chứng'} style={{ maxWidth: '100%', maxHeight: '65dvh', borderRadius: 10 }} />
          ) : null}
          {isPdf ? (
            <iframe title={file.originalName || 'PDF preview'} src={sourceUrl} style={{ width: '100%', minHeight: 520, border: 'none', borderRadius: 10, background: '#fff' }} />
          ) : null}
          {!isImage && !isPdf ? (
            <>
              <i className="fa-regular fa-file-lines" />
              <p>{file.originalName || file.fileUrl}</p>
            </>
          ) : null}
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            <a href={sourceUrl} target="_blank" rel="noreferrer">Mở tệp gốc</a>
            {isPdf ? (
              <>
                <span style={{ color: '#64748b', fontSize: 12 }}>
                  Nếu không xem được preview PDF, hãy tải tệp về máy.
                </span>
                <a href={sourceUrl} download={downloadName}>Tải xuống PDF</a>
              </>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  )
}
