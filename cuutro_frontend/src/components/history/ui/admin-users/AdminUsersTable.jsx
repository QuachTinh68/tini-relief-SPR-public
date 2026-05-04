import { useEffect, useMemo, useRef, useState } from 'react'
import { formatDateTime, formatRelative, initials } from '../../../../features/history/admin-users/utils/adminUsersUi'
import AdminUsersListEmptyState from './AdminUsersListEmptyState'

const columns = [
  { key: 'select', label: '' },
  { key: 'account', label: 'Tài khoản' },
  { key: 'role', label: 'Vai trò' },
  { key: 'status', label: 'Trạng thái' },
  { key: 'verify', label: 'Xác minh' },
  { key: 'updated', label: 'Cập nhật' },
  { key: 'actions', label: 'Thao tác', className: 'ta-right' },
]

function badgeClass(type, value) {
  if (type === 'role') return value === 'ADMIN' ? 'purple' : (value === 'VOLUNTEER' ? 'cyan' : 'gray')
  if (type === 'status') return value === 'ACTIVE' ? 'green' : (value === 'SUSPENDED' ? 'red' : 'gray')
  return value === 'VERIFIED' ? 'blue' : (value === 'PENDING' ? 'orange' : (value === 'NEED_MORE_INFO' ? 'orange' : (value === 'REJECTED' ? 'red' : 'gray')))
}

function badgeLabel(type, value) {
  if (type === 'role') return value
  if (type === 'status') return value === 'ACTIVE' ? 'HOẠT ĐỘNG' : (value === 'SUSPENDED' ? 'BỊ KHÓA' : 'ĐÃ XÓA')
  if (value === 'VERIFIED') return 'ĐÃ DUYỆT'
  if (value === 'PENDING') return 'CHỜ DUYỆT'
  if (value === 'NEED_MORE_INFO') return 'CẦN BỔ SUNG'
  if (value === 'REJECTED') return 'TỪ CHỐI'
  return 'KHÔNG ÁP DỤNG'
}

export default function AdminUsersTable({
  rows,
  selectedIds,
  onToggleSelect,
  onTogglePageSelect,
  onOpenDrawer,
  onEdit,
  onVerify,
  onSuspendToggle,
  onDelete,
  appliedSearchQuery = '',
  onClearFilters,
}) {
  const [openMenuId, setOpenMenuId] = useState('')
  const wrapperRef = useRef(null)
  const list = rows || []
  const isEmpty = list.length === 0
  const allChecked = useMemo(() => list.length > 0 && list.every((row) => selectedIds.includes(row.id)), [list, selectedIds])

  useEffect(() => {
    function handleOutside(event) {
      if (!wrapperRef.current?.contains(event.target)) setOpenMenuId('')
    }
    document.addEventListener('click', handleOutside)
    return () => document.removeEventListener('click', handleOutside)
  }, [])

  return (
    <div className="aum-table-wrap" ref={wrapperRef}>
      <table className="aum-table">
        <thead>
          <tr>
            <th><input type="checkbox" checked={allChecked} disabled={isEmpty} onChange={(event) => onTogglePageSelect(event.target.checked)} /></th>
            {columns.slice(1).map((column) => (
              <th key={column.key} className={column.className}>{column.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {isEmpty ? (
            <tr className="aum-table-empty-row" aria-live="polite">
              <td colSpan={7} className="aum-table-empty-cell">
                <AdminUsersListEmptyState appliedSearchQuery={appliedSearchQuery} onClearFilters={onClearFilters} />
              </td>
            </tr>
          ) : null}
          {!isEmpty ? list.map((row) => {
            const verifyValue = row.role === 'ADMIN' ? 'NONE' : row.verifiedStatus
            return (
            <tr key={row.id}>
              <td><input type="checkbox" checked={selectedIds.includes(row.id)} onChange={(event) => onToggleSelect(row.id, event.target.checked)} /></td>
              <td className="aum-account-cell" onClick={() => onOpenDrawer(row.id)}>
                <div className="aum-avatar">{initials(row.fullName)}</div>
                <div>
                  <div className="aum-name">{row.fullName}</div>
                  <div className="aum-sub">{row.code}</div>
                  <div className="aum-sub">{row.email || row.phone || '—'}</div>
                </div>
              </td>
              <td><span className={`aum-badge ${badgeClass('role', row.role)}`}>{badgeLabel('role', row.role)}</span></td>
              <td><span className={`aum-badge ${badgeClass('status', row.status)}`}>{badgeLabel('status', row.status)}</span></td>
              <td><span className={`aum-badge ${badgeClass('verify', verifyValue)}`}>{badgeLabel('verify', verifyValue)}</span></td>
              <td><strong>{formatRelative(row.updatedAt)}</strong><div className="aum-sub">{formatDateTime(row.updatedAt)}</div></td>
              <td className="ta-right">
                <div className="aum-row-actions">
                  <button type="button" className="aum-mini-btn" onClick={() => onOpenDrawer(row.id)}><i className="fa-solid fa-eye" /></button>
                  <button type="button" className="aum-mini-btn" onClick={() => onEdit(row.id)}><i className="fa-solid fa-pen" /></button>
                  <button type="button" className="aum-mini-btn" onClick={(event) => { event.stopPropagation(); setOpenMenuId(openMenuId === row.id ? '' : row.id) }}><i className="fa-solid fa-ellipsis-vertical" /></button>
                  {openMenuId === row.id ? (
                    <div className="aum-kebab">
                      {row.verifiedStatus !== 'VERIFIED' && row.role === 'VOLUNTEER' ? (
                        <button type="button" onClick={() => onVerify(row.id)}>Xác minh hồ sơ</button>
                      ) : null}
                      <button type="button" onClick={() => onSuspendToggle(row.id, row.status === 'SUSPENDED')}>
                        {row.status === 'SUSPENDED' ? 'Mở khóa tài khoản' : 'Khóa tài khoản'}
                      </button>
                      <button type="button" className="danger" onClick={() => onDelete(row.id)}>Xóa</button>
                    </div>
                  ) : null}
                </div>
              </td>
            </tr>
            )
          }) : null}
        </tbody>
      </table>
    </div>
  )
}
