import { useState } from 'react'
import { Outlet } from 'react-router-dom'

import AppHeader from '../dashboard/components/layout/AppHeader'
import Sidebar from '../dashboard/components/layout/Sidebar'
import MainContent from '../dashboard/components/layout/MainContent'

import '../styles/admin.css'

export default function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false)

  return (
    <div className="ad-app">
      <AppHeader />
      <div className={`ad-shell ${collapsed ? 'collapsed' : ''}`}>
        <Sidebar collapsed={collapsed} onToggle={() => setCollapsed((v) => !v)} />
        <MainContent>
        <Outlet />
        </MainContent>
      </div>
    </div>
  )
}
