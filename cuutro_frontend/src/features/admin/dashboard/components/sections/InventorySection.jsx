import { useEffect, useMemo, useState } from 'react'
import AidCard from '../shared/AidCard'
import StackedProgress from '../widgets/StackedProgress'
import EmptyState from '../widgets/EmptyState'

function fmt(value) {
  return new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 0 }).format(Number(value || 0))
}

export default function InventorySection({ items = [] }) {
  const PAGE_SIZE = 4
  const [page, setPage] = useState(1)

  const totalPages = Math.max(1, Math.ceil(items.length / PAGE_SIZE))
  const pageItems = useMemo(() => {
    const start = (page - 1) * PAGE_SIZE
    return items.slice(start, start + PAGE_SIZE)
  }, [items, page])

  useEffect(() => {
    setPage((prev) => Math.min(prev, totalPages))
  }, [totalPages])

  if (!items.length) {
    return (
      <AidCard title="Kho & tồn kho" className="ad-col-6">
        <EmptyState message="Không có dữ liệu kho/tồn kho từ database." />
      </AidCard>
    )
  }

  return (
    <AidCard title="Kho & tồn kho" className="ad-col-6">
      <div className="ad-stacked-list">
        {pageItems.map((row, idx) => {
          const total = Number(row.totalIn || 0) + Number(row.totalOut || 0) + Number(row.stock || 0)
          const input = total > 0 ? (Number(row.totalIn || 0) / total) * 100 : 0
          const output = total > 0 ? (Number(row.totalOut || 0) / total) * 100 : 0
          const stock = total > 0 ? (Number(row.stock || 0) / total) * 100 : 0
          return (
          <div key={String(row.id || `${row.name}-${idx}`)} className="ad-stacked-item">
            <strong>{row.name}</strong>
              <StackedProgress input={input} output={output} stock={stock} />
              <small>
                Nhập {fmt(row.totalIn)} - Xuất {fmt(row.totalOut)} - Tồn {fmt(row.stock)}
              </small>
          </div>
          )
        })}
      </div>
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

