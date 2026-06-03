import { useMemo } from 'react'
import AidCard from '../shared/AidCard'
import ReliefMap from './ReliefMap'

export default function ReliefMapCard({ items = [], loading = false, error = '', className = 'ad-col-7' }) {
  const hasMissingCoordinates = useMemo(
    () => items.some((item) => !Number.isFinite(item?.lat) || !Number.isFinite(item?.lng)),
    [items],
  )
  const missingMapLayers = useMemo(() => {
    const types = new Set(items.map((item) => item.type))
    return ['warehouse', 'volunteer'].filter((type) => !types.has(type))
  }, [items])

  return (
    <AidCard title="Bản đồ điều phối" subtitle="Não điều phối realtime" className={className}>
      {loading ? <div className="ad-empty-state">Đang tải bản đồ...</div> : null}
      {!loading && items.length ? <ReliefMap items={items} /> : null}
      {!loading && !items.length && !error ? (
        <div className="ad-empty-state">Không có dữ liệu bản đồ từ database.</div>
      ) : null}
      {error ? <div className="ad-note-warning">{error}</div> : null}
      {!error && hasMissingCoordinates ? (
        <div className="ad-note-warning">
          Có điểm dữ liệu chưa có tọa độ, đã bỏ qua marker không hợp lệ.
        </div>
      ) : null}
      {!error && missingMapLayers.length ? (
        <div className="ad-note-warning">
          Chưa có dữ liệu DB cho layer: {missingMapLayers.join(', ')}. Đang hiển thị layer còn lại.
        </div>
      ) : null}
    </AidCard>
  )
}

