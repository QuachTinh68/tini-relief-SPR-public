import { NavLink } from 'react-router-dom'

const NAV = [{ to: '/admin', end: true, label: 'Tổng quan' }]

export default function AdminSidebar() {
  return (
    <aside className="admin-sidebar">
      <div className="admin-brand">Quản trị</div>
      <nav className="admin-nav" aria-label="Menu quản trị">
        {NAV.map((item) => (
          <NavLink key={item.to} to={item.to} end={item.end} className={({ isActive }) => (isActive ? 'active' : undefined)}>
            {item.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}
