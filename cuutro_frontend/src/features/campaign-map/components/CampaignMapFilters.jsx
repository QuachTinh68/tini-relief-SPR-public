import { useEffect, useRef, useState } from 'react'

const CATEGORY_FILTERS = [
  { value: 'all', label: 'Tất cả' },
  { value: 'relief', label: 'Cứu trợ' },
  { value: 'disaster', label: 'Thiên tai' },
  { value: 'environment', label: 'Môi trường' },
  { value: 'education', label: 'Giáo dục' },
  { value: 'children', label: 'Trẻ em' },
  { value: 'poverty', label: 'Xóa nghèo' },
  { value: 'other', label: 'Khác' },
]

const STATUS_FILTERS = [
  { value: 'all', label: 'Tất cả trạng thái' },
  { value: 'FUNDRAISING_OPEN', label: 'Đang gây quỹ' },
  { value: 'OPERATING', label: 'Đang triển khai' },
  { value: 'CLOSED', label: 'Đã kết thúc' },
]

export default function CampaignMapFilters({
  searchText,
  onSearchTextChange,
  categories,
  onToggleCategory,
  status,
  onStatusChange,
}) {
  const chipsViewportRef = useRef(null)
  const [canScrollLeft, setCanScrollLeft] = useState(false)
  const [canScrollRight, setCanScrollRight] = useState(false)

  const updateScrollState = () => {
    const el = chipsViewportRef.current
    if (!el) return
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth)
    setCanScrollLeft(el.scrollLeft > 2)
    setCanScrollRight(el.scrollLeft < maxScroll - 2)
  }

  useEffect(() => {
    updateScrollState()
    const el = chipsViewportRef.current
    if (!el) return undefined
    el.addEventListener('scroll', updateScrollState, { passive: true })
    window.addEventListener('resize', updateScrollState)
    return () => {
      el.removeEventListener('scroll', updateScrollState)
      window.removeEventListener('resize', updateScrollState)
    }
  }, [])

  useEffect(() => {
    updateScrollState()
  }, [categories])

  const scrollChips = (direction) => {
    const el = chipsViewportRef.current
    if (!el) return
    el.scrollBy({ left: direction * 220, behavior: 'smooth' })
  }

  return (
    <div className="cm-toolbar">
      <div className="cm-toolbar__search" role="search">
        <i className="fa-solid fa-magnifying-glass" aria-hidden="true" />
        <input
          type="search"
          value={searchText}
          onChange={(event) => onSearchTextChange(event.target.value)}
          placeholder="Tìm theo tên chiến dịch, địa điểm"
        />
      </div>

      <div className="cm-toolbar__chips">
        <button
          type="button"
          className={`cm-chip-nav ${canScrollLeft ? '' : 'is-disabled'}`}
          onClick={() => scrollChips(-1)}
          disabled={!canScrollLeft}
          aria-label="Cuộn bộ lọc sang trái"
        >
          <i className="fa-solid fa-chevron-left" aria-hidden="true" />
        </button>

        <div className="cm-toolbar__chips-viewport" ref={chipsViewportRef}>
          <div className="cm-toolbar__chips-track">
            <button type="button" className="cm-chip cm-chip--type is-active">
              <i className="fa-solid fa-bullseye" aria-hidden="true" />
              Chiến dịch
            </button>
            {CATEGORY_FILTERS.map((chip) => (
              <button
                key={chip.value}
                type="button"
                className={`cm-chip ${categories.includes(chip.value) ? 'is-active' : ''}`}
                onClick={() => onToggleCategory(chip.value)}
              >
                {chip.label}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          className={`cm-chip-nav ${canScrollRight ? '' : 'is-disabled'}`}
          onClick={() => scrollChips(1)}
          disabled={!canScrollRight}
          aria-label="Cuộn bộ lọc sang phải"
        >
          <i className="fa-solid fa-chevron-right" aria-hidden="true" />
        </button>
      </div>

      <label className="cm-toolbar__status">
        <span>Lọc</span>
        <select value={status} onChange={(event) => onStatusChange(event.target.value)}>
          {STATUS_FILTERS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </label>
    </div>
  )
}
