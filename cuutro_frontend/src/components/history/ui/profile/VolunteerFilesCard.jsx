export default function VolunteerFilesCard({ files }) {
  return (
    <aside className="aid-card aid-col-5">
      <div className="aid-card-header">
        <div>
          <div className="aid-title">Minh chứng hồ sơ</div>
          <div className="aid-sub">Tệp CCCD/GPLX/chứng chỉ qua attachment + entity_attachment.</div>
        </div>
      </div>
      {(files || []).map((file) => (
        <div className="file-card" key={file.id}>
          <div>
            <strong><i className="fa-solid fa-file" /> {file.attachmentType || 'FILE'}</strong>
            <span>{file.originalName || file.fileUrl || 'Chưa có tệp'} · {file.isPublic ? 'Public' : 'Private'}</span>
          </div>
          <a className="btn secondary btn-sm" href={file.fileUrl || '#'} target="_blank" rel="noreferrer">Xem</a>
        </div>
      ))}
      {!files?.length ? <div className="up-empty">Chưa có minh chứng.</div> : null}
    </aside>
  )
}
