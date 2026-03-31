import EmptyState from './EmptyState'

export default function StatusTable({ columns, rows, className = '' }) {
  if (!rows?.length) return <EmptyState />

  return (
    <table className={`ad-table ${className}`.trim()}>
      <thead>
        <tr>
          {columns.map((col) => (
            <th key={col.key}>{col.header}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, index) => (
          <tr key={row.id || index}>
            {columns.map((col) => (
              <td key={`${row.id || index}-${col.key}`}>
                {col.render ? col.render(row[col.key], row) : row[col.key]}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

