import TableHeadRow from '../../../common/TableHeadRow'
import HistoryRow from './HistoryRow'

const columns = [
  { key: 'title', label: 'Tiêu đề' },
  { key: 'status', label: 'Trạng thái' },
  { key: 'severity', label: 'Mức độ' },
  { key: 'createdAt', label: 'Tạo lúc' },
  { key: 'actions', label: 'Thao tác' },
]

export default function HistoryTable({ rows, onOpenDetail }) {
  if (!rows.length) {
    return <div className="up-empty">Chưa có lịch sử yêu cầu hỗ trợ.</div>
  }

  return (
    <div className="up-table-wrap">
      <table className="up-table">
        <thead>
          <TableHeadRow columns={columns} />
        </thead>
        <tbody>
          {rows.map((row) => (
            <HistoryRow key={row.id} row={row} onOpenDetail={onOpenDetail} />
          ))}
        </tbody>
      </table>
    </div>
  )
}
