export default function TableHeadRow({ columns = [] }) {
  return (
    <tr>
      {columns.map((column) => (
        <th key={column.key} className={column.className}>
          {column.label}
        </th>
      ))}
    </tr>
  )
}
