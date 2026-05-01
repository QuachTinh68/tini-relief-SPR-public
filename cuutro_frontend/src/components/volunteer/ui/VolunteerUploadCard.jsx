import { useEffect, useMemo, useState } from 'react'

export default function VolunteerUploadCard({
  label,
  accept,
  multiple,
  file,
  displayName,
  onChange,
  onRemove,
}) {
  const hasFile = !!(file || displayName)
  const isImageFile = useMemo(
    () => Boolean(file && !multiple && typeof file.type === 'string' && file.type.startsWith('image/')),
    [file, multiple],
  )
  const [previewUrl, setPreviewUrl] = useState('')

  useEffect(() => {
    if (!isImageFile) {
      setPreviewUrl('')
      return undefined
    }
    const url = URL.createObjectURL(file)
    setPreviewUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [file, isImageFile])

  return (
    <label className={`upload-card ${hasFile ? 'has-file' : ''}`}>
      <input type="file" accept={accept} multiple={multiple} onChange={onChange} />
      {hasFile && (
        <div className="upload-actions">
          <button
            type="button"
            className="upload-action-btn danger"
            data-tooltip="Xóa file"
            onClick={onRemove}
            aria-label="Xóa tệp"
          >
            <i className="fa-solid fa-trash" aria-hidden />
          </button>
        </div>
      )}
      <span className="upload-card-content">
        <i className={`fa-solid ${hasFile ? 'fa-circle-check' : 'fa-cloud-arrow-up'}`} aria-hidden />
        <strong>{label}</strong>
        <span>
          {displayName || (multiple ? 'Ảnh/PDF/DOC · có thể chọn nhiều tệp' : 'Ảnh hoặc PDF')}
        </span>
      </span>
      {previewUrl ? (
        <div className="upload-preview">
          <img src={previewUrl} alt={`Xem trước ${label}`} />
        </div>
      ) : null}
    </label>
  )
}
