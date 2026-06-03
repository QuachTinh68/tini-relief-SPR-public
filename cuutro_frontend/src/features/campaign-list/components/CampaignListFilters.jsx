import { memo } from 'react'

import {
  CATEGORY_OPTIONS,
  STATUS_OPTIONS,
} from '../data/campaignListData'

function CampaignListFilters({
  searchText,
  statusFilter,
  categoryFilter,
  loading,
  onSearchTextChange,
  onStatusFilterChange,
  onCategoryFilterChange,
  onSubmit,
}) {
  const handleSubmit = (event) => {
    event.preventDefault()
    onSubmit()
  }

  return (
    <div className="cl-container cl-hero">
      <form className="cl-search-panel" onSubmit={handleSubmit}>
        <div className="cl-search-form">
          <label className="cl-field cl-field--search">
            <span className="cl-field-label cl-field-label--mobile">Tìm kiếm</span>
            <div className="cl-search-inline">
              <input
                value={searchText}
                onChange={(event) => onSearchTextChange(event.target.value)}
                placeholder="Tên chiến dịch, địa bàn..."
                aria-label="Tìm kiếm chiến dịch"
              />
              <button
                className="cl-search-submit"
                type="submit"
                disabled={loading}
                aria-label={loading ? 'Đang tải' : 'Tìm kiếm'}
              >
                <i className="fa-solid fa-magnifying-glass" aria-hidden="true" />
              </button>
            </div>
          </label>

          <label className="cl-field cl-field--filter">
            <span className="cl-field-label">Trạng thái</span>
            <select
              value={statusFilter}
              onChange={(event) => onStatusFilterChange(event.target.value)}
              aria-label="Lọc theo trạng thái"
            >
              {STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <label className="cl-field cl-field--filter">
            <span className="cl-field-label">Loại</span>
            <select
              value={categoryFilter}
              onChange={(event) => onCategoryFilterChange(event.target.value)}
              aria-label="Lọc theo loại chiến dịch"
            >
              {CATEGORY_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>

          <button className="cl-primary-btn cl-primary-btn--desktop" type="submit" disabled={loading}>
            {loading ? 'Đang tải...' : 'Tìm chiến dịch'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default memo(CampaignListFilters)
