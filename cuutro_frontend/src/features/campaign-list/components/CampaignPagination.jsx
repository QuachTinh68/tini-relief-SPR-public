import { memo } from 'react'

function CampaignPagination({
  currentPage,
  totalPages,
  totalElements,
  pageSize,
  onPageChange,
}) {
  if (totalPages <= 1) return null

  const startItem = currentPage * pageSize + 1
  const endItem = Math.min((currentPage + 1) * pageSize, totalElements)

  return (
    <div className="cl-pagination">
      <div className="cl-pagination-summary">
        Hiển thị {startItem}-{endItem} / {totalElements} chiến dịch
      </div>

      <div className="cl-pagination-actions">
        <button
          type="button"
          className="cl-page-btn"
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 0}
        >
          Trước
        </button>

        {Array.from({ length: totalPages }, (_, index) => (
          <button
            key={index}
            type="button"
            className={`cl-page-btn ${index === currentPage ? 'active' : ''}`}
            onClick={() => onPageChange(index)}
          >
            {index + 1}
          </button>
        ))}

        <button
          type="button"
          className="cl-page-btn"
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage >= totalPages - 1}
        >
          Sau
        </button>
      </div>
    </div>
  )
}

export default memo(CampaignPagination)
