function buildPageItems(page, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }).map((_, index) => index)
  }
  const first = 0
  const last = totalPages - 1
  const start = Math.max(1, page - 1)
  const end = Math.min(last - 1, page + 1)
  const items = [first]
  if (start > 1) items.push('left-ellipsis')
  for (let i = start; i <= end; i += 1) items.push(i)
  if (end < last - 1) items.push('right-ellipsis')
  items.push(last)
  return items
}

export default function AdminUsersPagination({
  page,
  totalPages,
  total,
  size,
  sizeOptions = [8, 16, 24, 50],
  onSizeChange,
  onPrev,
  onNext,
  onPick,
}) {
  const start = total === 0 ? 0 : page * size + 1
  const end = Math.min(total, (page + 1) * size)
  const pageItems = buildPageItems(page, totalPages)
  const isFirst = page <= 0
  const isLast = page + 1 >= totalPages
  return (
    <div className="aum-pagination">
      <div className="aum-pagination-meta">
        <span>Hiển thị <strong>{start}-{end}</strong> / {total} tài khoản</span>
        {onSizeChange ? (
          <label className="aum-size-picker">
            <span>Mỗi trang</span>
            <select value={size} onChange={(event) => onSizeChange(Number(event.target.value))}>
              {sizeOptions.map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
          </label>
        ) : null}
      </div>
      <div className="aum-page-controls">
        <button type="button" className="aum-page-btn aum-page-nav" disabled={isFirst} onClick={onPrev}>
          <i className="fa-solid fa-chevron-left" /> Trước
        </button>
        {pageItems.map((item) => {
          if (typeof item !== 'number') {
            return <span key={item} className="aum-page-ellipsis">...</span>
          }
          return (
            <button
              type="button"
              key={String(item)}
              className={`aum-page-btn ${item === page ? 'active' : ''}`.trim()}
              onClick={() => onPick(item)}
            >
              {item + 1}
            </button>
          )
        })}
        <button type="button" className="aum-page-btn aum-page-nav" disabled={isLast} onClick={onNext}>
          Sau <i className="fa-solid fa-chevron-right" />
        </button>
      </div>
    </div>
  )
}
