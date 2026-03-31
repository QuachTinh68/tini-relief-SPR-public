export default function PaginationControls({ page, size, total, onPageChange }) {
  const totalPages = Math.max(1, Math.ceil((total || 0) / (size || 1)))
  return (
    <div className="adn-pagination">
      <button type="button" disabled={page <= 0} onClick={() => onPageChange(page - 1)}>Trước</button>
      <span>Trang {page + 1}/{totalPages}</span>
      <button type="button" disabled={page + 1 >= totalPages} onClick={() => onPageChange(page + 1)}>Sau</button>
    </div>
  )
}
