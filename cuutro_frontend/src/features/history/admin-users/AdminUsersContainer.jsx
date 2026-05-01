import AdminUserDeleteModal from '../../../components/history/ui/admin-users/AdminUserDeleteModal'
import AdminUserFormModal from '../../../components/history/ui/admin-users/AdminUserFormModal'
import AdminUserVerifyModal from '../../../components/history/ui/admin-users/AdminUserVerifyModal'
import AdminUsersDrawer from '../../../components/history/ui/admin-users/AdminUsersDrawer'
import AdminUsersFilters from '../../../components/history/ui/admin-users/AdminUsersFilters'
import AdminUsersLightbox from '../../../components/history/ui/admin-users/AdminUsersLightbox'
import AdminUsersPagination from '../../../components/history/ui/admin-users/AdminUsersPagination'
import AdminUsersStatsGrid from '../../../components/history/ui/admin-users/AdminUsersStatsGrid'
import AdminUsersTable from '../../../components/history/ui/admin-users/AdminUsersTable'
import AdminUsersTopbar from '../../../components/history/ui/admin-users/AdminUsersTopbar'
import { useAdminUsersPage } from './hooks/useAdminUsersPage'
import { ROLE_OPTIONS, STATUS_OPTIONS, VERIFY_OPTIONS } from './utils/adminUsersUi'

function exportCsv(rows) {
  const header = ['id', 'code', 'fullName', 'email', 'phone', 'role', 'status', 'verifiedStatus', 'updatedAt']
  const body = rows.map((row) => [row.id, row.code, row.fullName, row.email, row.phone, row.role, row.status, row.verifiedStatus, row.updatedAt])
  const csv = [header, ...body].map((line) => line.map((item) => `"${String(item || '').replaceAll('"', '""')}"`).join(',')).join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'admin-users.csv'
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

export default function AdminUsersContainer() {
  const state = useAdminUsersPage()
  const rows = state.listQuery.data?.items || []
  const currentDeleteUser = rows.find((item) => item.id === state.deleteUserId) || (state.drawerDetailQuery.data?.id === state.deleteUserId ? state.drawerDetailQuery.data : null)

  return (
    <div className="aum-page">
      <AdminUsersTopbar onCreate={() => state.openEditor('create')} onExport={() => exportCsv(rows)} />
      <AdminUsersStatsGrid stats={state.listQuery.data?.stats} />
      <section className="aum-panel">
        <AdminUsersFilters
          filters={state.filters}
          roleOptions={ROLE_OPTIONS}
          statusOptions={STATUS_OPTIONS}
          verifyOptions={VERIFY_OPTIONS}
          onSearch={state.setSearch}
          onRole={state.setRole}
          onStatus={state.setStatus}
          onVerify={state.setVerify}
        />
        {state.selected.length ? (
          <div className="aum-bulk-bar">
            <strong>{state.selected.length} tài khoản được chọn</strong>
            <span className="spacer" />
            <button type="button" className="aum-btn aum-btn-light aum-btn-sm" onClick={() => state.setSelected([])}>Bỏ chọn</button>
            <button type="button" className="aum-btn aum-btn-light aum-btn-sm" onClick={() => state.bulkUpdate('SUSPENDED')}>Khóa</button>
            <button type="button" className="aum-btn aum-btn-light aum-btn-sm" onClick={() => state.bulkUpdate('ACTIVE')}>Mở khóa</button>
            <button type="button" className="aum-btn aum-btn-red aum-btn-sm" onClick={() => state.bulkUpdate('DELETED')}>Xóa</button>
          </div>
        ) : null}
        {state.listQuery.isPending ? <div className="aum-empty">Đang tải danh sách tài khoản…</div> : null}
        {state.listQuery.isError ? <div className="aum-error">{state.listQuery.error?.message || 'Không thể tải dữ liệu.'}</div> : null}
        {!state.listQuery.isPending && !state.listQuery.isError ? (
          <>
            {(rows || []).length ? <AdminUsersTable
              rows={rows}
              selectedIds={state.selected}
              onToggleSelect={(userId, checked) => state.setSelected((prev) => (checked ? [...new Set([...prev, userId])] : prev.filter((id) => id !== userId)))}
              onTogglePageSelect={(checked) => state.setSelected(checked ? [...new Set([...state.selected, ...rows.map((row) => row.id)])] : state.selected.filter((id) => !rows.some((row) => row.id === id)))}
              onOpenDrawer={state.setDrawerUserId}
              onEdit={(userId) => state.openEditor('edit', userId)}
              onVerify={(userId) => state.openVerify(userId)}
              onSuspendToggle={state.toggleSuspend}
              onDelete={state.setDeleteUserId}
            /> : (
              <div className="aum-empty">
                <div>Không tìm thấy tài khoản phù hợp.</div>
                <div style={{ marginTop: 10 }}>
                  <button type="button" className="aum-btn aum-btn-light aum-btn-sm" onClick={state.resetFilters}>
                    Hiển thị tất cả
                  </button>
                </div>
              </div>
            )}
            <AdminUsersPagination
              page={state.page}
              totalPages={state.totalPages}
              total={Number(state.listQuery.data?.total || 0)}
              size={Number(state.listQuery.data?.size || state.pageSize || 8)}
              sizeOptions={state.pageSizeOptions}
              onSizeChange={state.setPageSize}
              onPrev={() => state.setPage((v) => Math.max(0, v - 1))}
              onNext={() => state.setPage((v) => Math.min(state.totalPages - 1, v + 1))}
              onPick={state.setPage}
            />
          </>
        ) : null}
        {state.errorMessage ? <div className="aum-error">{state.errorMessage}</div> : null}
      </section>

      <AdminUsersDrawer
        open={Boolean(state.drawerUserId)}
        loading={state.drawerDetailQuery.isLoading || state.drawerDetailQuery.isFetching}
        error={state.drawerDetailQuery.isError ? state.drawerDetailQuery.error?.message : ''}
        detail={state.drawerDetailQuery.data}
        onClose={() => state.setDrawerUserId('')}
        onEdit={() => state.openEditor('edit', state.drawerUserId)}
        onVerify={() => state.openVerify(state.drawerUserId, {
          verifiedStatus: state.drawerDetailQuery.data?.volunteerProfile?.verifiedStatus,
          availableStatus: state.drawerDetailQuery.data?.volunteerProfile?.availableStatus,
        })}
        onSuspendToggle={(isSuspended) => state.toggleSuspend(state.drawerUserId, isSuspended)}
        onDelete={() => state.setDeleteUserId(state.drawerUserId)}
        onOpenLightbox={state.setLightboxFile}
      />

      <AdminUserFormModal open={state.editor.open} mode={state.editor.mode} form={state.editor.form} errors={state.formErrors} setForm={(next) => state.setEditor((prev) => ({ ...prev, form: typeof next === 'function' ? next(prev.form) : next }))} onClose={() => state.setEditor({ open: false, mode: 'create', userId: '', form: state.editor.form })} onSubmit={state.submitEditor} pending={state.savePending} />
      <AdminUserVerifyModal
        open={state.verifyState.open}
        state={state.verifyState}
        detail={state.verifyDetailQuery.data}
        loading={state.verifyDetailQuery.isLoading || state.verifyDetailQuery.isFetching}
        issues={state.verifyIssues}
        error={state.verifyError}
        setState={state.setVerifyState}
        onClose={() => state.setVerifyState({ open: false, userId: '', verifiedStatus: 'PENDING', availableStatus: 'AVAILABLE', note: '' })}
        onSubmit={state.submitVerify}
        pending={state.verifyPending}
      />
      <AdminUserDeleteModal open={Boolean(state.deleteUserId)} user={currentDeleteUser} onClose={() => state.setDeleteUserId('')} onConfirm={state.confirmDelete} pending={state.statusPending} />
      <AdminUsersLightbox file={state.lightboxFile} onClose={() => state.setLightboxFile(null)} />
      {state.actionError ? <div className="aum-error">{state.actionError}</div> : null}
    </div>
  )
}
