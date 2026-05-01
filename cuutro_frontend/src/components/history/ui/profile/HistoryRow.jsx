function formatDate(value) {
  if (!value) return '—'
  return new Date(value).toLocaleString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

export default function HistoryRow({ row, onOpenDetail }) {
  return (
    <tr>
      <td>{row.title}</td>
      <td>{row.status}</td>
      <td>{row.severity}</td>
      <td>{formatDate(row.createdAt)}</td>
      <td>
        <button className="up-btn up-btn-secondary" type="button" onClick={() => onOpenDetail(row.id)}>
          Xem
        </button>
      </td>
    </tr>
  )
}
