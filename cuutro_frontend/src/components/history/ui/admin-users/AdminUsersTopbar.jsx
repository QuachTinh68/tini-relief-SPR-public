export default function AdminUsersTopbar({ onCreate, onExport }) {
  return (
    <section className="aum-topbar">
      <div className="aum-topbar-title">
        <h1>Quản lý người dùng</h1>
      </div>
      <div className="aum-topbar-actions">
        <button type="button" className="aum-btn aum-btn-light" onClick={onExport}>
          <i className="fa-solid fa-file-export" /> Xuất dữ liệu
        </button>
        <button type="button" className="aum-btn" onClick={onCreate}>
          <i className="fa-solid fa-user-plus" /> Thêm tài khoản
        </button>
      </div>
    </section>
  )
}
