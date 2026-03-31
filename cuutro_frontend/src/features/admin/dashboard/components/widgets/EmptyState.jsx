export default function EmptyState({ message = 'Không có dữ liệu để hiển thị.' }) {
  return <div className="ad-empty-state">{message}</div>
}

