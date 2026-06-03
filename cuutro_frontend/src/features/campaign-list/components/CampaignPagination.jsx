import { memo } from 'react'

function buildPageItems(totalPages, currentPage) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index)
  }

  const pages = new Set([0, totalPages - 1, currentPage, currentPage - 1, currentPage + 1])
  const sorted = [...pages]
    .filter((index) => index >= 0 && index < totalPages)
    .sort((a, b) => a - b)

  const items = []
  for (let i = 0; i < sorted.length; i += 1) {
    const page = sorted[i]
    if (i > 0 && page - sorted[i - 1] > 1) {
      items.push(`gap-${sorted[i - 1]}-${page}`)
    }
    items.push(page)
  }
  return items
}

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
  const pageItems = buildPageItems(totalPages, currentPage)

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

        {pageItems.map((item) => {
          if (typeof item === 'string') {
            return (
              <span key={item} className="cl-page-gap" aria-hidden="true">
                ...
              </span>
            )
          }
          return (
            <button
              key={item}
              type="button"
              className={`cl-page-btn ${item === currentPage ? 'active' : ''}`}
              onClick={() => onPageChange(item)}
            >
              {item + 1}
            </button>
          )
        })}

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
