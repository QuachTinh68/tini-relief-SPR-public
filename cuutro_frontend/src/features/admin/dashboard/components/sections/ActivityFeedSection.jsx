import { useEffect, useMemo, useState } from 'react'
import AidCard from '../shared/AidCard'
import StatusTable from '../widgets/StatusTable'

const COLUMNS = [
  { key: 'time', header: 'Giờ' },
  { key: 'content', header: 'Hoạt động' },
  { key: 'group', header: 'Nhóm' },
]

export default function ActivityFeedSection({ items = [] }) {
  const PAGE_SIZE = 4
  const [page, setPage] = useState(1)
  const totalPages = Math.max(1, Math.ceil(items.length / PAGE_SIZE))
  const pageRows = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE
    return items.slice(start, start + PAGE_SIZE)
  }, [items, page])

  useEffect(() => {
    setPage((prev) => Math.min(prev, totalPages))
  }, [totalPages])

  return (
    <AidCard title="Nhật ký hoạt động" subtitle="Mới nhất trước" className="ad-col-6">
      <StatusTable columns={COLUMNS} rows={pageRows} className="ad-activity-table" />
      {items.length > PAGE_SIZE ? (
        <div className="ad-list-pagination">
          <button type="button" onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1}>
            Trước
          </button>
          <span>Trang {page}/{totalPages}</span>
          <button type="button" onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page >= totalPages}>
            Sau
          </button>
        </div>
      ) : null}
    </AidCard>
  )
}

