import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useMutation, useQueryClient } from '@tanstack/react-query'

import ReportStatsGrid from '../../../../components/history/ui/admin-reports/ReportStatsGrid'
import ReportTabs from '../../../../components/history/ui/admin-reports/ReportTabs'
import ReportFiltersRow from '../../../../components/history/ui/admin-reports/ReportFiltersRow'
import ReportTable from '../../../../components/history/ui/admin-reports/ReportTable'
import ReportDeleteConfirmModal from '../../../../components/history/ui/admin-reports/ReportDeleteConfirmModal'
import { useAdminCampaignReportsList } from '../hooks/useAdminCampaignReportsList'
import { deleteAdminCampaignReport } from '../api/adminCampaignReportsApi'

import '../styles/adminCampaignReports.css'

export default function AdminCampaignReportsPage() {
  const navigate = useNavigate()
  const [sp, setSp] = useSearchParams()
  const qc = useQueryClient()
  const [deleteTarget, setDeleteTarget] = useState(null)

  const tab = sp.get('tab') ?? 'ALL'
  const q = sp.get('q') ?? ''

  const filters = useMemo(
    () => ({
      // Status is driven by tabs to avoid duplicated filtering controls.
      q: q?.trim() ? q.trim() : null,
      page: 0,
      size: 50,
    }),
    [q],
  )

  const { data, isLoading, error } = useAdminCampaignReportsList(filters)
  const deleteMut = useMutation({
    mutationFn: (id) => deleteAdminCampaignReport(id),
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: ['admin', 'campaign-reports'] })
    },
  })

  const items = useMemo(() => {
    const list = data?.items ?? []
    if (tab === 'ALL') return list
    if (tab === 'PENDING') return list.filter((r) => ['SUBMITTED', 'NEED_MORE_INFO', 'DRAFT'].includes(r.status))
    if (tab === 'APPROVED') return list.filter((r) => ['APPROVED', 'UNPUBLISHED'].includes(r.status))
    if (tab === 'PUBLIC') return list.filter((r) => r.status === 'PUBLISHED')
    if (tab === 'REJECTED') return list.filter((r) => r.status === 'REJECTED')
    return list
  }, [data?.items, tab])

  const rowCountText = `${items.length} báo cáo`
  const busy = deleteMut.isPending

  return (
    <div className="acr-root">
      <div className="acr-head">
        <div>
          <h1>Quản lý báo cáo hậu chiến dịch</h1>
          {isLoading ? <p className="acr-muted">Đang tải dữ liệu…</p> : null}
          {error ? <p className="acr-muted">{error.message}</p> : null}
        </div>
      </div>

      <ReportStatsGrid stats={data?.stats} />

      <article className="acr-panel">
        <div className="acr-toolbar">
          <ReportTabs
            value={tab}
            counts={data?.tabCounts}
            onChange={(next) => {
              setSp((prev) => {
                const nextSp = new URLSearchParams(prev)
                nextSp.set('tab', next)
                return nextSp
              })
            }}
          />
          <ReportFiltersRow
            q={q}
            onQueryChange={(next) => {
              setSp((prev) => {
                const nextSp = new URLSearchParams(prev)
                nextSp.set('q', next)
                return nextSp
              })
            }}
          />
        </div>

        <div className="acr-section">
          <div>
            <h2>Danh sách báo cáo PDF</h2>
          </div>
          <span className="acr-badge bgr">{rowCountText}</span>
        </div>

        <ReportTable
          items={items}
          onOpenDetail={(id) => navigate(`/admin/campaign-reports/${id}`)}
          onDelete={(row) => setDeleteTarget(row)}
        />
      </article>

      <ReportDeleteConfirmModal
        open={Boolean(deleteTarget)}
        busy={busy}
        reportTitle={deleteTarget?.title}
        onClose={() => setDeleteTarget(null)}
        onConfirm={async () => {
          const id = deleteTarget?.id
          if (!id) return
          try {
            await deleteMut.mutateAsync(id)
            setDeleteTarget(null)
          } catch (e) {
            window.alert(e?.message || 'Không thể xóa báo cáo.')
          }
        }}
      />
    </div>
  )
}

