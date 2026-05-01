import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Outlet } from 'react-router-dom'

import AppHeader from '../dashboard/components/layout/AppHeader'
import Sidebar from '../dashboard/components/layout/Sidebar'
import MainContent from '../dashboard/components/layout/MainContent'
import { getAuthSession, onAuthSessionChange } from '../../auth/api/authStorage'

import '../styles/admin.css'

export default function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false)
  const [authSession, setAuthSession] = useState(() => getAuthSession())
  const navigate = useNavigate()

  useEffect(() => onAuthSessionChange(setAuthSession), [])

  const canAccessAdmin = useMemo(() => {
    const token = authSession?.accessToken || authSession?.refreshToken
    const role = String(authSession?.user?.role || '').toUpperCase()
    if (!token) return false
    return role === 'ADMIN' || role === 'ROLE_ADMIN'
  }, [authSession])

  useEffect(() => {
    const token = authSession?.accessToken || authSession?.refreshToken
    if (!token) {
      navigate('/login', { replace: true, state: { notice: 'Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.' } })
      return
    }
    if (!canAccessAdmin) {
      navigate('/', { replace: true })
    }
  }, [authSession, canAccessAdmin, navigate])

  if (!canAccessAdmin) return null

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
