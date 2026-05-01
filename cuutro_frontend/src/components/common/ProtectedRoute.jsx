import PropTypes from 'prop-types'
import { Navigate } from 'react-router-dom'
import { getAuthSession } from '../../features/auth/api/authStorage'

function normalizeRole(role) {
  const raw = String(role || '').trim().toUpperCase()
  if (raw.startsWith('ROLE_')) return raw.slice(5)
  return raw
}

export default function ProtectedRoute({ children, roles = [], requireVerified = false }) {
  const session = getAuthSession()
  const token = session?.accessToken || session?.refreshToken
  if (!token) return <Navigate to="/login" replace />

  const user = session?.user || {}
  const role = normalizeRole(user.role)
  const acceptedRoles = roles.map(normalizeRole)
  if (acceptedRoles.length && !acceptedRoles.includes(role)) {
    return <Navigate to="/" replace />
  }

  if (requireVerified) {
    const verified = String(user.verifiedStatus || '').toUpperCase()
    const available = String(user.availableStatus || '').toUpperCase()
    if (verified && verified !== 'VERIFIED') return <Navigate to="/volunteer/profile" replace />
    if (available === 'SUSPENDED') return <Navigate to="/volunteer/profile" replace />
  }

  return children
}

ProtectedRoute.propTypes = {
  children: PropTypes.node.isRequired,
  roles: PropTypes.arrayOf(PropTypes.string),
  requireVerified: PropTypes.bool,
}

